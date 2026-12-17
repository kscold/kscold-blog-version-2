package com.kscold.blog.social.application.service;

import com.kscold.blog.social.domain.model.Feed;
import java.text.Normalizer;
import java.util.ArrayList;
import java.util.Arrays;
import java.util.LinkedHashSet;
import java.util.List;
import java.util.Set;
import java.util.regex.Pattern;

/** 본문은 그대로 보존하고, 글 끝에 따로 적은 해시태그만 검색용으로 색인한다. */
final class FeedHashtags {
    private static final int MAX_TAGS = 30;
    private static final Pattern TAG =
            Pattern.compile("#[\\p{L}\\p{N}_][\\p{L}\\p{M}\\p{N}_-]{0,63}");
    private static final Pattern FENCE = Pattern.compile("^ {0,3}(`{3,}|~{3,})(.*)$");
    private static final Set<String> HIDDEN = Set.of("공개", "비공개");

    private FeedHashtags() {}

    static List<String> extract(String content) {
        if (content == null || !content.contains("#")) return List.of();
        String[] lines = content.split("\\r?\\n");
        List<String> tokens = new ArrayList<>();
        int i = lines.length - 1;
        for (; i >= 0; i--) {
            String line = lines[i];
            if (line.isBlank()) continue;
            if (!line.matches(" {0,3}#.*")) break;
            String[] words = line.strip().split("(?U)\\s+");
            if (!Arrays.stream(words).allMatch(word -> TAG.matcher(word).matches())) break;
            if (words.length + tokens.size() > MAX_TAGS) return List.of();
            tokens.addAll(0, Arrays.asList(words));
        }
        if (tokens.isEmpty() || hasOpenFence(lines, i)) return List.of();
        return tokens.stream()
                .map(token -> Normalizer.normalize(token.substring(1), Normalizer.Form.NFC))
                .filter(tag -> !HIDDEN.contains(tag))
                .distinct()
                .toList();
    }

    static List<String> onEdit(Feed feed, String content) {
        List<String> next = extract(content);
        List<String> stored = feed.getTags();
        if (stored == null || stored.isEmpty()) return next;
        List<String> previous = extract(feed.getContent());
        if (previous.equals(next)) return stored;

        // 본문과 무관하게 등록한 태그를 보존하고, 관리자가 통합한 이름을 되살리지 않는다.
        Set<String> result = new LinkedHashSet<>(stored);
        result.removeAll(previous);
        for (String tag : next) {
            if (!previous.contains(tag) || stored.contains(tag)) result.add(tag);
        }
        return new ArrayList<>(result);
    }

    private static boolean hasOpenFence(String[] lines, int end) {
        String open = null;
        for (int i = 0; i <= end; i++) {
            var match = FENCE.matcher(lines[i]);
            if (!match.matches()) continue;
            if (open == null) open = match.group(1);
            else if (match.group(1).startsWith(open) && match.group(2).isBlank()) open = null;
        }
        return open != null;
    }
}
