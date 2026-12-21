package com.kscold.blog.shortlink.adapter.in.web.dto.request;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;

@Getter
@Builder
@AllArgsConstructor
public class SaveShortLinkRequest {

    @NotBlank
    @Size(max = 40)
    private String code;

    @NotBlank
    @Size(max = 80)
    private String label;

    @NotBlank
    @Size(max = 2048)
    private String destinationUrl;

    @NotBlank
    @Size(max = 30)
    private String source;

    @Size(max = 60)
    private String campaign;

    private boolean active;
}
