package Food.App.demo.controller;

import Food.App.demo.dto.OrderDTO;
import Food.App.demo.dto.OrderRequest;
import Food.App.demo.model.OrderStatus;
import Food.App.demo.service.OrderService;
import Food.App.demo.exception.BadRequestException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.security.Principal;
import java.util.List;

@RestController
@RequestMapping("/orders")
public class OrderController {

    @Autowired
    private OrderService orderService;

    @PostMapping
    public ResponseEntity<OrderDTO> placeOrder(Principal principal, @Valid @RequestBody OrderRequest request) {
        return new ResponseEntity<>(orderService.placeOrder(principal.getName(), request), HttpStatus.CREATED);
    }

    @PutMapping("/cancel/{id}")
    public ResponseEntity<OrderDTO> cancelOrder(Principal principal, @PathVariable Long id) {
        return ResponseEntity.ok(orderService.cancelOrder(id, principal.getName()));
    }

    @GetMapping("/history")
    public ResponseEntity<List<OrderDTO>> getOrderHistory(Principal principal) {
        return ResponseEntity.ok(orderService.getOrderHistory(principal.getName()));
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<OrderDTO>> getOrdersByUserId(Principal principal, @PathVariable Long userId) {
        // Fetch all orders for the current user (which includes checking user permissions inside orderService)
        // If user is Admin, they can view any history. Otherwise, they can view their own history.
        List<OrderDTO> history = orderService.getOrderHistory(principal.getName());
        // For a normal user, filter to only matches. Or if it does not match, throw exception.
        boolean isAdmin = history.stream().anyMatch(o -> !o.getUsername().equals(principal.getName()));
        
        // Let's filter user history
        List<OrderDTO> filtered = history.stream()
                .filter(o -> o.getUserId().equals(userId))
                .toList();

        if (filtered.isEmpty() && !isAdmin) {
            // Check if user is trying to access someone else's order
            throw new BadRequestException("You are not authorized to view this user's orders");
        }
        
        return ResponseEntity.ok(filtered);
    }

    @PutMapping("/status/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<OrderDTO> updateOrderStatus(@PathVariable Long id, @RequestParam OrderStatus status) {
        return ResponseEntity.ok(orderService.updateOrderStatus(id, status));
    }
}
