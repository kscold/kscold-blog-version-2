package com.kscold.blog.shortlink.domain.model;

import java.time.LocalDateTime;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;
import org.springframework.data.annotation.CreatedDate;
import org.springframework.data.annotation.Id;
import org.springframework.data.annotation.LastModifiedDate;
import org.springframework.data.mongodb.core.index.Indexed;
import org.springframework.data.mongodb.core.mapping.Document;

/** 짧은 주소 하나. 코드로 들어온 방문자를 목적지로 보내고, 어느 출처에서 왔는지 묶어 센다. */
@Getter
@Setter
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Document(collection = "short_links")
public class ShortLink {

    @Id private String id;

    @Indexed(unique = true)
    private String code;

    private String label;
    private String destinationUrl;
    private String source;
    private String campaign;
    private boolean active;

    @CreatedDate private LocalDateTime createdAt;
    @LastModifiedDate private LocalDateTime updatedAt;
}
