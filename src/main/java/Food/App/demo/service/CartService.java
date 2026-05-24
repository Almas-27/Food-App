package Food.App.demo.service;

import Food.App.demo.dto.CartItemDTO;
import Food.App.demo.exception.BadRequestException;
import Food.App.demo.exception.ResourceNotFoundException;
import Food.App.demo.model.CartItem;
import Food.App.demo.model.MenuItem;
import Food.App.demo.model.User;
import Food.App.demo.repository.CartItemRepository;
import Food.App.demo.repository.MenuItemRepository;
import Food.App.demo.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

@Service
@Slf4j
public class CartService {

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    public List<CartItemDTO> getCartForUser(String username) {
        log.info("Fetching cart for user: {}", username);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        return cartItemRepository.findByUserId(user.getId()).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public CartItemDTO addItemToCart(String username, Long menuItemId, int quantity) {
        log.info("Adding menu item {} to cart for user: {}", menuItemId, username);
        if (quantity <= 0) {
            throw new BadRequestException("Quantity must be greater than zero");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        MenuItem menuItem = menuItemRepository.findById(menuItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Menu item not found"));

        Optional<CartItem> existingItem = cartItemRepository.findByUserIdAndMenuItemId(user.getId(), menuItemId);

        CartItem cartItem;
        if (existingItem.isPresent()) {
            cartItem = existingItem.get();
            cartItem.setQuantity(cartItem.getQuantity() + quantity);
        } else {
            cartItem = CartItem.builder()
                    .user(user)
                    .menuItem(menuItem)
                    .quantity(quantity)
                    .build();
        }

        CartItem saved = cartItemRepository.save(cartItem);
        return convertToDTO(saved);
    }

    @Transactional
    public CartItemDTO updateCartItemQuantity(String username, Long cartItemId, int quantity) {
        log.info("Updating cart item {} quantity to {} for user: {}", cartItemId, quantity, username);
        if (quantity <= 0) {
            throw new BadRequestException("Quantity must be greater than zero");
        }

        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (!cartItem.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("This cart item does not belong to the user");
        }

        cartItem.setQuantity(quantity);
        CartItem saved = cartItemRepository.save(cartItem);
        return convertToDTO(saved);
    }

    @Transactional
    public void removeItemFromCart(String username, Long cartItemId) {
        log.info("Removing cart item {} for user: {}", cartItemId, username);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        CartItem cartItem = cartItemRepository.findById(cartItemId)
                .orElseThrow(() -> new ResourceNotFoundException("Cart item not found"));

        if (!cartItem.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("This cart item does not belong to the user");
        }

        cartItemRepository.delete(cartItem);
    }

    @Transactional
    public void clearCart(String username) {
        log.info("Clearing cart for user: {}", username);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));
        cartItemRepository.deleteByUserId(user.getId());
    }

    private CartItemDTO convertToDTO(CartItem cartItem) {
        return CartItemDTO.builder()
                .id(cartItem.getId())
                .menuItemId(cartItem.getMenuItem().getId())
                .menuItemName(cartItem.getMenuItem().getName())
                .menuItemPrice(cartItem.getMenuItem().getPrice())
                .menuItemImageUrl(cartItem.getMenuItem().getImageUrl())
                .quantity(cartItem.getQuantity())
                .build();
    }
}
