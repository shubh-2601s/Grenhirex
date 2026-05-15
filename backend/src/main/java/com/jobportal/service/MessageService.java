package com.jobportal.service;

import com.jobportal.dto.ConversationDTO;
import com.jobportal.model.Message;
import com.jobportal.model.User;
import com.jobportal.repository.MessageRepository;
import com.jobportal.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class MessageService {

    private final MessageRepository messageRepository;
    private final UserRepository userRepository;

    public Message sendMessage(String senderEmail, Long receiverId, String content) {
        User sender = userRepository.findByEmail(senderEmail)
                .orElseThrow(() -> new RuntimeException("Sender not found"));
        User receiver = userRepository.findById(receiverId)
                .orElseThrow(() -> new RuntimeException("Receiver not found"));

        Message message = new Message();
        message.setSender(sender);
        message.setReceiver(receiver);
        message.setContent(content);
        return messageRepository.save(message);
    }

    public List<Message> getConversation(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return messageRepository.findConversation(user.getId());
    }

    public List<ConversationDTO> getConversations(String email) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        
        List<Message> allMessages = messageRepository.findConversation(user.getId());
        if (allMessages == null) return new ArrayList<>();

        Map<Long, ConversationDTO> conversationsMap = new HashMap<>();

        for (Message m : allMessages) {
            if (m.getSender() == null || m.getReceiver() == null) continue;
            
            User other = m.getSender().getId().equals(user.getId()) ? m.getReceiver() : m.getSender();
            if (other == null) continue;
            
            conversationsMap.put(other.getId(), new ConversationDTO(
                other.getId(), 
                other.getName(), 
                m.getContent(), 
                m.getTimestamp()
            ));
        }

        return new ArrayList<>(conversationsMap.values())
                .stream()
                .sorted((c1, c2) -> {
                    LocalDateTime t1 = c1.getLastMessageTimestamp();
                    LocalDateTime t2 = c2.getLastMessageTimestamp();
                    if (t1 == null && t2 == null) return 0;
                    if (t1 == null) return 1;
                    if (t2 == null) return -1;
                    return t2.compareTo(t1);
                })
                .collect(Collectors.toList());
    }

    public List<Message> getConversationBetween(String email, Long otherUserId) {
        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return messageRepository.findBetweenUsers(user.getId(), otherUserId);
    }
}
