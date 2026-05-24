package Food.App.demo.service;

import Food.App.demo.dto.RestaurantDTO;
import Food.App.demo.exception.ResourceNotFoundException;
import Food.App.demo.model.Restaurant;
import Food.App.demo.repository.RestaurantRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class RestaurantService {

    @Autowired
    private RestaurantRepository restaurantRepository;

    public List<RestaurantDTO> getAllRestaurants() {
        log.info("Fetching all restaurants");
        return restaurantRepository.findAll().stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public RestaurantDTO getRestaurantById(Long id) {
        log.info("Fetching restaurant by id: {}", id);
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + id));
        return convertToDTO(restaurant);
    }

    @Transactional
    public RestaurantDTO createRestaurant(RestaurantDTO dto) {
        log.info("Creating new restaurant: {}", dto.getName());
        Restaurant restaurant = Restaurant.builder()
                .name(dto.getName())
                .description(dto.getDescription())
                .address(dto.getAddress())
                .phone(dto.getPhone())
                .imageUrl(dto.getImageUrl())
                .build();
        
        Restaurant saved = restaurantRepository.save(restaurant);
        return convertToDTO(saved);
    }

    @Transactional
    public RestaurantDTO updateRestaurant(Long id, RestaurantDTO dto) {
        log.info("Updating restaurant with id: {}", id);
        Restaurant restaurant = restaurantRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Restaurant not found with id: " + id));

        restaurant.setName(dto.getName());
        restaurant.setDescription(dto.getDescription());
        restaurant.setAddress(dto.getAddress());
        restaurant.setPhone(dto.getPhone());
        restaurant.setImageUrl(dto.getImageUrl());

        Restaurant updated = restaurantRepository.save(restaurant);
        return convertToDTO(updated);
    }

    @Transactional
    public void deleteRestaurant(Long id) {
        log.info("Deleting restaurant with id: {}", id);
        if (!restaurantRepository.existsById(id)) {
            throw new ResourceNotFoundException("Restaurant not found with id: " + id);
        }
        restaurantRepository.deleteById(id);
    }

    private RestaurantDTO convertToDTO(Restaurant restaurant) {
        return RestaurantDTO.builder()
                .id(restaurant.getId())
                .name(restaurant.getName())
                .description(restaurant.getDescription())
                .address(restaurant.getAddress())
                .phone(restaurant.getPhone())
                .imageUrl(restaurant.getImageUrl())
                .build();
    }
}
