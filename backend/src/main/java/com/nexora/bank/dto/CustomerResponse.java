
package com.nexora.bank.dto;

public class CustomerResponse {

    private Long customerId;
    private String fullName;
    private String email;
    private String phone;

    public CustomerResponse(
            Long customerId,
            String fullName,
            String email,
            String phone) {
        this.customerId = customerId;
        this.fullName = fullName;
        this.email = email;
        this.phone = phone;
    }

    public Long getCustomerId() {
        return customerId;
    }

    public String getFullName() {
        return fullName;
    }

    public String getEmail() {
        return email;
    }

    public String getPhone() {
        return phone;
    }
}
