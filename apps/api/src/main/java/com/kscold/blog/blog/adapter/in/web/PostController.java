package com.kscold.blog.blog.adapter.in.web;

import com.kscold.blog.analytics.application.service.ViewCounter;
import com.kscold.blog.blog.adapter.in.web.dto.request.TagArchiveRequest;
import com.kscold.blog.blog.adapter.in.web.dto.response.PostResponse;
import com.kscold.blog.blog.application.dto.command.PostCreateCommand;
import com.kscold.blog.blog.application.dto.command.PostUpdateCommand;
import com.kscold.blog.blog.application.port.in.AccessRequestUseCase;
import com.kscold.blog.blog.application.port.in.CategoryUseCase;
import com.kscold.blog.blog.application.port.in.PostUseCase;
import com.kscold.blog.blog.domain.model.Category;
import com.kscold.blog.blog.domain.model.Post;
import com.kscold.blog.exception.InvalidRequestException;
import com.kscold.blog.exception.ResourceNotFoundException;
import com.kscold.blog.shared.web.ApiResponse;
import com.kscold.blog.shared.web.BoundedPageRequestFactory;
import com.kscold.blog.shared.web.ClientIdentifierResolver;
import com.kscold.blog.shared.web.PublicSearchQueryNormalizer;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

/** 포스트 관련 REST API 컨트롤러 */
@Slf4j
@RestController
@RequestMapping("/posts")
@RequiredArgsConstructor
public class PostController {

    private static final int MAX_PUBLIC_PAGE_INDEX = 499;
    private static final Set<String> PUBLIC_SORT_FIELDS =
            Set.of("publishedAt", "createdAt", "updatedAt", "views");

    private final PostUseCase postUseCase;
    private final AccessRequestUseCase accessRequestUseCase;
    private final CategoryUseCase categoryUseCase;
    private final ViewCounter viewCounter;
    private final ClientIdentifierResolver clientIdentifierResolver;

    @GetMapping
    public ResponseEntity<ApiResponse<Page<PostResponse>>> getAllPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size,
            @RequestParam(defaultValue = "publishedAt") String sortBy,
            @RequestParam(defaultValue = "desc") String sortDirection) {
        Sort.Direction direction =
                sortDirection.equalsIgnoreCase("asc") ? Sort.Direction.ASC : Sort.Direction.DESC;
        String safeSortBy = PUBLIC_SORT_FIELDS.contains(sortBy) ? sortBy : "publishedAt";
        Pageable pageable = publicPageable(page, size, stableSort(direction, safeSortBy));
        Page<Post> posts = postUseCase.getAll(pageable);
        return ResponseEntity.ok(ApiResponse.success(toPublicPostResponses(posts)));
    }

    @GetMapping("/featured")
    public ResponseEntity<ApiResponse<List<PostResponse>>> getFeaturedPosts(
            @RequestParam(defaultValue = "5") int limit) {
        Pageable pageable =
                BoundedPageRequestFactory.of(0, limit, stableSort(Sort.Direction.DESC, "views"));
        List<Post> posts = postUseCase.getFeatured(pageable);
        return ResponseEntity.ok(ApiResponse.success(toPublicPostResponses(posts)));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<PostResponse>> getPostById(
            @PathVariable String id,
            @AuthenticationPrincipal String userId,
            HttpServletRequest request) {
        Post post = postUseCase.getById(id);
        requirePublishedOrAdmin(post);
        recordView(post, request);
        return ResponseEntity.ok(ApiResponse.success(applyRestriction(post, userId)));
    }

    @GetMapping("/slug/{slug}")
    public ResponseEntity<ApiResponse<PostResponse>> getPostBySlug(
            @PathVariable String slug,
            @AuthenticationPrincipal String userId,
            HttpServletRequest request) {
        Post post = postUseCase.getBySlug(slug);
        requirePublishedOrAdmin(post);
        recordView(post, request);
        return ResponseEntity.ok(ApiResponse.success(applyRestriction(post, userId)));
    }

    /** 공개 단건 API에서 초안·보관 글의 존재와 본문이 노출되지 않도록 관리자만 허용한다. */
    private void requirePublishedOrAdmin(Post post) {
        if (post.getStatus() != Post.Status.PUBLISHED && !hasAdminRole()) {
            throw ResourceNotFoundException.post(post.getId());
        }
    }

    private void recordView(Post post, HttpServletRequest request) {
        if (post.getStatus() != Post.Status.PUBLISHED) return;
        String clientIdentifier = clientIdentifierResolver.resolve(request);
        if (viewCounter.incrementIfUnique("posts", post.getId(), "POST", clientIdentifier)) {
            post.setViews(post.getViews() + 1); // 응답에 최신값 반영
        }
    }

    @GetMapping("/category/{categoryId}")
    public ResponseEntity<ApiResponse<Page<PostResponse>>> getPostsByCategory(
            @PathVariable String categoryId,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable =
                publicPageable(page, size, stableSort(Sort.Direction.DESC, "publishedAt"));
        Page<Post> posts = postUseCase.getByCategory(categoryId, pageable);
        return ResponseEntity.ok(ApiResponse.success(toPublicPostResponses(posts)));
    }

    @GetMapping("/tag/{tagId}")
    public ResponseEntity<ApiResponse<Page<PostResponse>>> getPostsByTag(
            @PathVariable String tagId, @ModelAttribute TagArchiveRequest request) {
        Pageable pageable =
                publicPageable(
                        request.pageIndex(),
                        request.pageSize(),
                        stableSort(Sort.Direction.DESC, request.sortField()));
        Page<Post> posts = postUseCase.getByTag(tagId, pageable);
        return ResponseEntity.ok(ApiResponse.success(toPublicPostResponses(posts)));
    }

    @GetMapping("/search")
    public ResponseEntity<ApiResponse<Page<PostResponse>>> searchPosts(
            @RequestParam String q,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "10") int size) {
        Pageable pageable =
                publicPageable(page, size, stableSort(Sort.Direction.DESC, "publishedAt"));
        Page<Post> posts = postUseCase.search(PublicSearchQueryNormalizer.normalize(q), pageable);
        return ResponseEntity.ok(ApiResponse.success(toPublicPostResponses(posts)));
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PostResponse>> createPost(
            @Valid @RequestBody PostCreateCommand command, @AuthenticationPrincipal String userId) {
        Post post = postUseCase.create(command, userId);
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success(toFullPostResponse(post), "포스트가 생성되었습니다"));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<PostResponse>> updatePost(
            @PathVariable String id, @Valid @RequestBody PostUpdateCommand command) {
        Post post = postUseCase.update(id, command);
        return ResponseEntity.ok(ApiResponse.success(toFullPostResponse(post), "포스트가 수정되었습니다"));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<Void> deletePost(@PathVariable String id) {
        postUseCase.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping(value = "/admin", params = "summary=true")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<PostResponse>>> listAdminPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size,
            @RequestParam(defaultValue = "") @jakarta.validation.constraints.Size(max = 100)
                    String query,
            @RequestParam(required = false) Post.Status status) {
        Pageable pageable =
                BoundedPageRequestFactory.of(
                        page, size, stableSort(Sort.Direction.DESC, "createdAt"));
        var posts = postUseCase.searchAdmin(query.strip(), status, pageable);
        return ResponseEntity.ok()
                .cacheControl(org.springframework.http.CacheControl.noStore())
                .body(ApiResponse.success(toPublicPostResponses(posts)));
    }

    @GetMapping("/admin")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Page<PostResponse>>> getAdminPosts(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "20") int size) {
        Pageable pageable =
                BoundedPageRequestFactory.of(
                        page, size, stableSort(Sort.Direction.DESC, "createdAt"));
        Page<Post> posts = postUseCase.getAllAdmin(pageable);
        return ResponseEntity.ok(ApiResponse.success(posts.map(this::toFullPostResponse)));
    }

    @GetMapping("/exists/slug/{slug}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<ApiResponse<Boolean>> checkSlugExists(@PathVariable String slug) {
        boolean exists = postUseCase.existsBySlug(slug);
        return ResponseEntity.ok(ApiResponse.success(exists));
    }

    private PostResponse applyRestriction(Post post, String userId) {
        boolean restrictedPost = isRestrictedPost(post);
        if (!restrictedPost) {
            return PostResponse.from(post);
        }
        if (hasAdminRole()
                || accessRequestUseCase.hasAccess(
                        userId, post.getId(), post.getCategory().getId())) {
            return PostResponse.from(post, true);
        }

        return PostResponse.restricted(post);
    }

    private Pageable publicPageable(int page, int size, Sort sort) {
        if (page > MAX_PUBLIC_PAGE_INDEX) {
            throw InvalidRequestException.invalidInput("공개 포스트 페이지 상한을 초과했습니다.");
        }
        return BoundedPageRequestFactory.of(page, size, sort);
    }

    private Sort stableSort(Sort.Direction direction, String primaryField) {
        return Sort.by(direction, primaryField, "id");
    }

    private Page<PostResponse> toPublicPostResponses(Page<Post> posts) {
        RestrictionPolicy policy = loadRestrictionPolicy();
        return posts.map(post -> PostResponse.summary(post, isRestrictedPost(post, policy)));
    }

    private List<PostResponse> toPublicPostResponses(List<Post> posts) {
        RestrictionPolicy policy = loadRestrictionPolicy();
        return posts.stream()
                .map(post -> PostResponse.summary(post, isRestrictedPost(post, policy)))
                .toList();
    }

    private PostResponse toFullPostResponse(Post post) {
        return PostResponse.from(post, isRestrictedPost(post));
    }

    private boolean isRestrictedPost(Post post) {
        if (post.getCategory() == null) return false;
        if (Boolean.TRUE.equals(post.getPublicOverride())) return false;

        try {
            Category category = categoryUseCase.getById(post.getCategory().getId());
            return Boolean.TRUE.equals(category.getRestricted());
        } catch (Exception exception) {
            log.warn("포스트 제한 카테고리를 확인하지 못해 접근을 제한합니다: {}", post.getId());
            return true;
        }
    }

    private RestrictionPolicy loadRestrictionPolicy() {
        try {
            Set<String> restrictedCategoryIds =
                    categoryUseCase.getAll().stream()
                            .filter(category -> Boolean.TRUE.equals(category.getRestricted()))
                            .map(Category::getId)
                            .collect(Collectors.toUnmodifiableSet());
            return new RestrictionPolicy(restrictedCategoryIds, true);
        } catch (Exception exception) {
            log.warn("포스트 목록의 제한 카테고리를 확인하지 못해 안전 모드로 처리합니다");
            return new RestrictionPolicy(Set.of(), false);
        }
    }

    private boolean isRestrictedPost(Post post, RestrictionPolicy policy) {
        if (post.getCategory() == null) return false;
        if (Boolean.TRUE.equals(post.getPublicOverride())) return false;
        return !policy.resolved()
                || policy.restrictedCategoryIds().contains(post.getCategory().getId());
    }

    private record RestrictionPolicy(Set<String> restrictedCategoryIds, boolean resolved) {}

    private boolean hasAdminRole() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return auth != null
                && auth.getAuthorities().stream()
                        .anyMatch(a -> a.getAuthority().equals("ROLE_ADMIN"));
    }
}
