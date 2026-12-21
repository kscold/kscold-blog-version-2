package com.kscold.blog.config;

import com.kscold.blog.exception.ErrorCode;
import com.kscold.blog.identity.adapter.in.web.CookieCsrfProtectionFilter;
import com.kscold.blog.identity.adapter.in.web.JwtAuthenticationFilter;
import com.kscold.blog.shared.web.ApiResponse;
import com.kscold.blog.shared.web.ratelimit.ApiRateLimitFilter;
import jakarta.servlet.DispatcherType;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.config.annotation.method.configuration.EnableMethodSecurity;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.annotation.web.configuration.EnableWebSecurity;
import org.springframework.security.config.annotation.web.configurers.AbstractHttpConfigurer;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.security.web.firewall.RequestRejectedHandler;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;
import tools.jackson.databind.ObjectMapper;

@Configuration
@EnableWebSecurity
@EnableMethodSecurity
@RequiredArgsConstructor
public class SecurityConfig {

    private static final String[] PUBLIC_READ_PATHS = {
        "/posts/**",
        "/categories/**",
        "/tags/**",
        "/search/**",
        "/github/**",
        "/users/profile/*",
        "/users/*/feeds",
        "/feeds/**",
        "/guestbook/**",
        "/admin-night/calendar",
        "/admin-night/programs/*/summary",
        "/vault/**",
        "/access-requests/check/**"
    };

    private static final String[] ADMIN_POST_READ_PATHS = {"/posts/admin", "/posts/exists/**"};

    private final JwtAuthenticationFilter jwtAuthenticationFilter;
    private final CookieCsrfProtectionFilter cookieCsrfProtectionFilter;
    private final ApiRateLimitFilter apiRateLimitFilter;
    private final ObjectMapper objectMapper;
    private final CorsOriginPolicy corsOriginPolicy;

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http) throws Exception {
        http.csrf(AbstractHttpConfigurer::disable)
                .cors(cors -> cors.configurationSource(corsConfigurationSource()))
                .anonymous(AbstractHttpConfigurer::disable)
                .sessionManagement(
                        session -> session.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
                .exceptionHandling(
                        exceptions ->
                                exceptions
                                        .authenticationEntryPoint(
                                                (request, response, authException) ->
                                                        writeErrorResponse(
                                                                response,
                                                                ErrorCode.UNAUTHORIZED,
                                                                "인증이 필요합니다. 다시 로그인해주세요."))
                                        .accessDeniedHandler(
                                                (request, response, accessDeniedException) ->
                                                        writeErrorResponse(
                                                                response,
                                                                ErrorCode.FORBIDDEN,
                                                                "접근 권한이 없습니다.")))
                .authorizeHttpRequests(
                        auth ->
                                auth
                                        // 오류 경로로 넘기는 내부 전달을 막으면 실제 상태 코드 대신 401 이 나간다.
                                        // 이 경로는 상태 코드에 맞는 표준 오류 본문만 돌려준다.
                                        .dispatcherTypeMatchers(DispatcherType.ERROR)
                                        .permitAll()
                                        // 공개 포스트 와일드카드보다 먼저 관리자 조회 경로를 잠근다.
                                        .requestMatchers(HttpMethod.GET, ADMIN_POST_READ_PATHS)
                                        .hasRole("ADMIN")
                                        .requestMatchers(HttpMethod.HEAD, ADMIN_POST_READ_PATHS)
                                        .hasRole("ADMIN")
                                        // 공개 엔드포인트
                                        .requestMatchers(HttpMethod.GET, PUBLIC_READ_PATHS)
                                        .permitAll()
                                        // GET으로 공개한 리소스는 본문 없는 HEAD 검사에도 같은 권한을 적용한다.
                                        .requestMatchers(HttpMethod.HEAD, PUBLIC_READ_PATHS)
                                        .permitAll()
                                        // 피드 쓰기 공개 엔드포인트
                                        .requestMatchers(
                                                HttpMethod.POST, "/lectures/hansalim/feedback")
                                        .permitAll()
                                        .requestMatchers(HttpMethod.POST, "/feeds/*/like")
                                        .permitAll()
                                        .requestMatchers(HttpMethod.PUT, "/feeds/*/like")
                                        .permitAll()
                                        // 댓글 좋아요는 피드 좋아요와 같이 비로그인도 허용
                                        .requestMatchers(
                                                HttpMethod.POST, "/feeds/*/comments/*/like")
                                        .permitAll()
                                        .requestMatchers(
                                                HttpMethod.POST, "/admin-night/programs/*/votes")
                                        .permitAll()
                                        .requestMatchers("/payments/ai-agent-bloom/**")
                                        .permitAll()
                                        // Vault 쓰기 공개 엔드포인트
                                        .requestMatchers(HttpMethod.POST, "/vault/agent/chat")
                                        .permitAll()
                                        .requestMatchers(
                                                HttpMethod.POST, "/vault/agent/chat/stream")
                                        .permitAll()
                                        .requestMatchers(
                                                HttpMethod.POST, "/vault/agent/page/chat/stream")
                                        .permitAll()
                                        .requestMatchers(
                                                "/auth/login",
                                                "/auth/register",
                                                "/auth/refresh",
                                                "/auth/logout",
                                                "/auth/recover-username",
                                                "/auth/request-password-reset",
                                                "/auth/reset-password",
                                                "/auth/password-reset/validate")
                                        .permitAll()
                                        .requestMatchers("/health")
                                        .permitAll()
                                        // 짧은 주소 이동 (GET·HEAD)
                                        .requestMatchers(HttpMethod.GET, "/go/*")
                                        .permitAll()
                                        .requestMatchers(HttpMethod.HEAD, "/go/*")
                                        .permitAll()
                                        // 팀 내부 문서 (자체 비밀번호 검증)
                                        .requestMatchers(HttpMethod.POST, "/team/private")
                                        .permitAll()
                                        // 정적 리소스
                                        .requestMatchers("/uploads/**")
                                        .permitAll()
                                        // 웹소켓
                                        .requestMatchers("/ws/**", "/socket.io/**")
                                        .permitAll()
                                        // 페이지 방문 트래킹 (비로그인 허용)
                                        .requestMatchers(HttpMethod.POST, "/analytics/page-visit")
                                        .permitAll()
                                        // 관리자 엔드포인트
                                        .requestMatchers("/admin/**")
                                        .hasRole("ADMIN")
                                        // 그 외 모든 요청은 인증 필요
                                        .anyRequest()
                                        .authenticated())
                .addFilterBefore(
                        jwtAuthenticationFilter, UsernamePasswordAuthenticationFilter.class)
                .addFilterBefore(cookieCsrfProtectionFilter, JwtAuthenticationFilter.class)
                // 요청 제한은 로그인 정보를 읽은 뒤에 사용자·관리자를 가려서 센다.
                .addFilterAfter(apiRateLimitFilter, JwtAuthenticationFilter.class);

        return http.build();
    }

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    /**
     * 방화벽이 걸러낸 요청(정의되지 않은 HTTP 메서드, 세미콜론이 든 경로 등)에 표준 형식의 400 을 바로 돌려준다.
     *
     * <p>기본 처리기는 걸러진 요청을 서블릿의 오류 경로로 넘겨 필터를 다시 지나게 하는데, 그 결과가 서블릿 컨테이너 버전에 따라 달라진다.
     */
    @Bean
    public RequestRejectedHandler requestRejectedHandler() {
        return (request, response, exception) ->
                writeErrorResponse(response, ErrorCode.INVALID_INPUT_VALUE, "잘못된 요청입니다.");
    }

    @Bean
    public CorsConfigurationSource corsConfigurationSource() {
        CorsConfiguration configuration = new CorsConfiguration();
        configuration.setAllowedOrigins(corsOriginPolicy.allowedOrigins());
        configuration.setAllowedMethods(
                List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        configuration.setAllowedHeaders(List.of("*"));
        configuration.setAllowCredentials(true);
        configuration.setMaxAge(3600L);

        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/**", configuration);
        return source;
    }

    private void writeErrorResponse(
            jakarta.servlet.http.HttpServletResponse response, ErrorCode errorCode, String message)
            throws java.io.IOException {
        response.setStatus(errorCode.getStatus().value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding("UTF-8");
        objectMapper.writeValue(
                response.getWriter(), ApiResponse.error(errorCode.getCode(), message));
    }
}
