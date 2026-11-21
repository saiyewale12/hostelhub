package com.hostelhub.dto;

import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

public record OwnerApplicationRequest(
        @Size(max = 120) String personalName,
        @Size(max = 180) @Pattern(regexp = "^$|^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$", message = "Enter a valid email") String personalEmail,
        @Pattern(regexp = "^$|^[+]?[0-9 -]{10,16}$", message = "Enter a valid phone number") String personalPhone,
        @Size(max = 180) String legalName,
        @Pattern(regexp = "^$|^[A-Za-z]{5}[0-9]{4}[A-Za-z]$", message = "Enter a valid PAN") String panNumber,
        @Size(max = 40) String businessRegistrationNumber,
        @Pattern(regexp = "^$|^[0-9]{2}[A-Z]{5}[0-9]{4}[A-Z][1-9A-Z]Z[0-9A-Z]$", message = "Enter a valid GSTIN") String gstNumber,
        @Size(max = 150) String propertyName,
        @Size(max = 240) String addressLine,
        @Size(max = 160) String locality,
        @Size(max = 100) String city,
        @Size(max = 100) String state,
        @Pattern(regexp = "^$|^[1-9][0-9]{5}$", message = "Enter a valid 6-digit PIN code") String pinCode
) { }
