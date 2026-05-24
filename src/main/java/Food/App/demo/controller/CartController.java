package Food.App.demo.controller;

import Food.App.demo.dto.CartItemDTO;
import Food.App.demo.service.CartService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/cart")
public class CartController {

    @Autowired
    private CartService cartService;

    @GetMapping
    public ResponseEntity<List<CartItemDTO>> getCart(Principal principal) {
        return ResponseEntity.ok(cartService.getCartForUser(principal.getName()));
    }

    @PostMapping("/add")
    public ResponseEntity<CartItemDTO> addItemToCart(
            Principal principal,
            @RequestParam Long menuItemId,
            @RequestParam(defaultValue = "1") int quantity) {
        return ResponseEntity.ok(cartService.addItemToCart(principal.getName(), menuItemId, quantity));
    }

    @PutMapping("/update/{cartItemId}")
    public ResponseEntity<CartItemDTO> updateCartItem(
            Principal principal,
            @PathVariable Long cartItemId,
            @RequestParam int quantity) {
        return ResponseEntity.ok(cartService.updateCartItemQuantity(principal.getName(), cartItemId, quantity));
    }

    @DeleteMapping("/remove/{cartItemId}")
    public ResponseEntity<String> removeItem(Principal principal, @PathVariable Long cartItemId) {
        cartService.removeItemFromCart(principal.getName(), cartItemId);
        return ResponseEntity.ok("Item removed from cart");
    }

    @DeleteMapping("/clear")
    public ResponseEntity<String> clearCart(Principal principal) {
        cartService.clearCart(principal.getName());
        return ResponseEntity.ok("Cart cleared successfully");
    }
}
