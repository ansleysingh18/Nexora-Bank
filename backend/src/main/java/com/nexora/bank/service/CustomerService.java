
package com.nexora.bank.service;

import com.nexora.bank.entity.Customer;
import com.nexora.bank.repository.CustomerRepository;

import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final PasswordEncoder passwordEncoder;

    public CustomerService(
            CustomerRepository customerRepository,
            PasswordEncoder passwordEncoder) {

        this.customerRepository = customerRepository;
        this.passwordEncoder = passwordEncoder;
    }

    // CUSTOMER REGISTRATION
    @Transactional
    public Customer registerCustomer(Customer customer) {

        if (customerRepository.existsByEmail(customer.getEmail())) {
            throw new IllegalArgumentException(
                    "Email already registered"
            );
        }

        customer.setPassword(
                passwordEncoder.encode(customer.getPassword())
        );

        return customerRepository.save(customer);
    }

    // GET CUSTOMER DETAILS
    public Customer getCustomerByEmail(String email) {

        return customerRepository.findByEmail(email)
                .orElseThrow(() ->
                        new IllegalArgumentException(
                                "Customer not found"
                        ));
    }

    // UPDATE PROFILE
    @Transactional
    public Customer updateProfile(
            String email,
            String fullName,
            String phone) {

        Customer customer = getCustomerByEmail(email);

        if (fullName == null || fullName.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Full name is required"
            );
        }

        if (phone == null || phone.trim().isEmpty()) {
            throw new IllegalArgumentException(
                    "Phone number is required"
            );
        }

        customer.setFullName(fullName.trim());
        customer.setPhone(phone.trim());

        return customerRepository.save(customer);
    }

    // CHANGE PASSWORD
    @Transactional
    public void changePassword(
            String email,
            String currentPassword,
            String newPassword) {

        Customer customer = getCustomerByEmail(email);

        if (currentPassword == null ||
                currentPassword.isBlank()) {
            throw new IllegalArgumentException(
                    "Current password is required"
            );
        }

        if (!passwordEncoder.matches(
                currentPassword,
                customer.getPassword())) {

            throw new IllegalArgumentException(
                    "Current password is incorrect"
            );
        }

        if (newPassword == null || newPassword.length() < 8) {
            throw new IllegalArgumentException(
                    "New password must contain at least 8 characters"
            );
        }

        if (passwordEncoder.matches(
                newPassword,
                customer.getPassword())) {

            throw new IllegalArgumentException(
                    "New password must be different from current password"
            );
        }

        customer.setPassword(
                passwordEncoder.encode(newPassword)
        );

        customerRepository.save(customer);
    }
}
