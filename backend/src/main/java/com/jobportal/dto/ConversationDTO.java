package com.jobportal.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class ConversationDTO {
    private Long otherUserId;
    private String otherUserName;
    private String lastMessageContent;
    private LocalDateTime lastMessageTimestamp;
}
