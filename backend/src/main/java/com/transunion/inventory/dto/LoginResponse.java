package com.transunion.inventory.dto;

import lombok.Data;

@Data
public class LoginResponse {
    private String token;
    private String role;
    private String username;
    private Long userId;
}
