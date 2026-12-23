package com.hostelhub.dto;

public class HostelResponseDTO {

    private Long id;
    private String name;
    private String email;
    private String phone;
    private String address;
    private String propertyType;
    private String description;
    private String amenities;
    private String imageUrl;

    public HostelResponseDTO() {
    }

    public HostelResponseDTO(Long id, String name, String email, String phone, String address) {
        this(id, name, email, phone, address, null, null, null, null);
    }

    public HostelResponseDTO(Long id, String name, String email, String phone, String address,
                             String propertyType, String description, String amenities, String imageUrl) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.address = address;
        this.propertyType = propertyType;
        this.description = description;
        this.amenities = amenities;
        this.imageUrl = imageUrl;
    }

    public Long getId() {
        return id;
    }

    public void setId(Long id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public String getEmail() {
        return email;
    }

    public void setEmail(String email) {
        this.email = email;
    }

    public String getPhone() {
        return phone;
    }

    public void setPhone(String phone) {
        this.phone = phone;
    }

    public String getAddress() {
        return address;
    }

    public void setAddress(String address) {
        this.address = address;
    }

    public String getPropertyType() {
        return propertyType;
    }

    public void setPropertyType(String propertyType) {
        this.propertyType = propertyType;
    }

    public String getDescription() {
        return description;
    }

    public void setDescription(String description) {
        this.description = description;
    }

    public String getAmenities() {
        return amenities;
    }

    public void setAmenities(String amenities) {
        this.amenities = amenities;
    }

    public String getImageUrl() {
        return imageUrl;
    }

    public void setImageUrl(String imageUrl) {
        this.imageUrl = imageUrl;
    }
}
