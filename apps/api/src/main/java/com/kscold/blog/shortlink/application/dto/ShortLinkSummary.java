package com.kscold.blog.shortlink.application.dto;

import com.kscold.blog.shortlink.domain.model.ShortLink;
import com.kscold.blog.shortlink.domain.model.ShortLinkStats;

/** 관리자 화면에 보여 줄 짧은 주소와 그 집계. */
public record ShortLinkSummary(ShortLink link, ShortLinkStats stats) {}
