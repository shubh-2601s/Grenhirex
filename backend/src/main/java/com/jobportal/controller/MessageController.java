package com.jobportal.controller;

import com.jobportal.dto.ConversationDTO;
import com.jobportal.model.Message;
import com.jobportal.service.MessageService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/messages")
@RequiredArgsConstructor
public class MessageController {

    private final MessageService messageService;

    @PostMapping
    public ResponseEntity<Message> sendMessage(Principal principal,
                                                @RequestBody Map<String, Object> body) {
        Long receiverId = Long.valueOf(body.get("receiverId").toString());
        String content = String.valueOf(body.get("content"));
        return ResponseEntity.ok(messageService.sendMessage(principal.getName(), receiverId, content));
    }

    @GetMapping("/conversations")
    public ResponseEntity<List<ConversationDTO>> getConversations(Principal principal) {
        return ResponseEntity.ok(messageService.getConversations(principal.getName()));
    }

    @GetMapping
    public ResponseEntity<List<Message>> getMyMessages(Principal principal) {
        return ResponseEntity.ok(messageService.getConversation(principal.getName()));
    }

    @GetMapping("/{userId}")
    public ResponseEntity<List<Message>> getConversation(Principal principal,
                                                           @PathVariable Long userId) {
        return ResponseEntity.ok(messageService.getConversationBetween(principal.getName(), userId));
    }
}
