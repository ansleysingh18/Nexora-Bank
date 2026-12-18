
package com.nexora.bank.controller;

import com.nexora.bank.dto.RegisterRequest;
import com.nexora.bank.dto.CustomerResponse;
import com.nexora.bank.entity.Customer;
import com.nexora.bank.service.CustomerService;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/customers")
@CrossOrigin(origins = "http://localhost:5173")
public class CustomerController {

    private final CustomerService customerService;

    public CustomerController(CustomerService customerService) {
        this.customerService = customerService;
    }

    // REGISTER CUSTOMER
    @PostMapping("/register")
    public ResponseEntity<?> registerCustomer(
            @RequestBody RegisterRequest request) {

        try {
            Customer customer = new Customer();

            customer.setFullName(request.getFullName());
            customer.setEmail(request.getEmail());
            customer.setPhone(request.getPhone());
            customer.setPassword(request.getPassword());

            Customer savedCustomer =
                    customerService.registerCustomer(customer);

            CustomerResponse response = new CustomerResponse(
                    savedCustomer.getCustomerId(),
                    savedCustomer.getFullName(),
                    savedCustomer.getEmail(),
                    savedCustomer.getPhone()
            );

            return ResponseEntity
                    .status(HttpStatus.CREATED)
                    .body(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    // GET LOGGED-IN CUSTOMER
    @GetMapping("/me")
    public ResponseEntity<?> getLoggedInCustomer(
            Authentication authentication) {

        Customer customer = customerService.getCustomerByEmail(
                authentication.getName()
        );

        CustomerResponse response = new CustomerResponse(
                customer.getCustomerId(),
                customer.getFullName(),
                customer.getEmail(),
                customer.getPhone()
        );

        return ResponseEntity.ok(response);
    }

    // UPDATE PROFILE
    @PutMapping("/me")
    public ResponseEntity<?> updateProfile(
            @RequestBody ProfileUpdateRequest request,
            Authentication authentication) {

        try {
            Customer customer = customerService.updateProfile(
                    authentication.getName(),
                    request.getFullName(),
                    request.getPhone()
            );

            CustomerResponse response = new CustomerResponse(
                    customer.getCustomerId(),
                    customer.getFullName(),
                    customer.getEmail(),
                    customer.getPhone()
            );

            return ResponseEntity.ok(response);

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .badRequest()
                    .body(e.getMessage());
        }
    }

    // CHANGE PASSWORD
    @PutMapping("/change-password")
    public ResponseEntity<?> changePassword(
            @RequestBody ChangePasswordRequest request,
            Authentication authentication) {

        try {
            customerService.changePassword(
                    authentication.getName(),
                    request.getCurrentPassword(),
                    request.getNewPassword()
            );

            return ResponseEntity.ok(
                    java.util.Map.of(
                            "message",
                            "Password changed successfully"
                    )
            );

        } catch (IllegalArgumentException e) {
            return ResponseEntity
                    .badRequest()
                    .body(
                            java.util.Map.of(
                                    "message",
                                    e.getMessage()
                            )
                    );
        }
    }

    // PROFILE REQUEST
    public static class ProfileUpdateRequest {

        private String fullName;
        private String phone;

        public String getFullName() {
            return fullName;
        }

        public void setFullName(String fullName) {
            this.fullName = fullName;
        }

        public String getPhone() {
            return phone;
        }

        public void setPhone(String phone) {
            this.phone = phone;
        }
    }

    // PASSWORD REQUEST
    public static class ChangePasswordRequest {

        private String currentPassword;
        private String newPassword;

        public String getCurrentPassword() {
            return currentPassword;
        }

        public void setCurrentPassword(String currentPassword) {
            this.currentPassword = currentPassword;
        }

        public String getNewPassword() {
            return newPassword;
        }

        public void setNewPassword(String newPassword) {
            this.newPassword = newPassword;
        }
    }
}
