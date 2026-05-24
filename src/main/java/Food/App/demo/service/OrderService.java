package Food.App.demo.service;

import Food.App.demo.dto.OrderDTO;
import Food.App.demo.dto.OrderItemDTO;
import Food.App.demo.dto.OrderRequest;
import Food.App.demo.exception.BadRequestException;
import Food.App.demo.exception.ResourceNotFoundException;
import Food.App.demo.model.*;
import Food.App.demo.repository.*;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.util.List;
import java.util.stream.Collectors;

@Service
@Slf4j
public class OrderService {

    @Autowired
    private OrderRepository orderRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private CartItemRepository cartItemRepository;

    @Autowired
    private EmailService emailService;

    @Transactional
    public OrderDTO placeOrder(String username, OrderRequest request) {
        log.info("User {} is placing an order", username);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<CartItem> cartItems = cartItemRepository.findByUserId(user.getId());
        if (cartItems.isEmpty()) {
            throw new BadRequestException("Cannot place order with an empty cart");
        }

        // Calculate total amount
        BigDecimal totalAmount = BigDecimal.ZERO;
        for (CartItem item : cartItems) {
            BigDecimal itemTotal = item.getMenuItem().getPrice().multiply(BigDecimal.valueOf(item.getQuantity()));
            totalAmount = totalAmount.add(itemTotal);
        }

        // Create Order
        Order order = Order.builder()
                .user(user)
                .status(OrderStatus.CONFIRMED) // Default status after successful checkout
                .totalAmount(totalAmount)
                .address(request.getAddress())
                .phone(request.getPhone())
                .build();

        // Create Order Items
        List<OrderItem> orderItems = cartItems.stream().map(cartItem -> 
            OrderItem.builder()
                    .order(order)
                    .menuItem(cartItem.getMenuItem())
                    .quantity(cartItem.getQuantity())
                    .price(cartItem.getMenuItem().getPrice())
                    .build()
        ).collect(Collectors.toList());

        order.setOrderItems(orderItems);

        // Save Order & Cascade Order Items
        Order savedOrder = orderRepository.save(order);
        log.info("Order #{} placed successfully for user: {}", savedOrder.getId(), username);

        // Clear user's cart
        cartItemRepository.deleteByUserId(user.getId());

        // Send order confirmation email
        emailService.sendOrderConfirmationEmail(user.getEmail(), savedOrder.getId(), savedOrder.getTotalAmount().toString());

        return convertToDTO(savedOrder);
    }

    @Transactional
    public OrderDTO cancelOrder(Long orderId, String username) {
        log.info("User {} requesting cancellation of order #{}", username, orderId);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        // Security check: Only the user who placed it or an ADMIN can cancel it
        if (!user.getRole().equals(Role.ROLE_ADMIN) && !order.getUser().getId().equals(user.getId())) {
            throw new BadRequestException("You are not authorized to cancel this order");
        }

        if (order.getStatus().equals(OrderStatus.DELIVERED)) {
            throw new BadRequestException("Delivered orders cannot be cancelled");
        }

        if (order.getStatus().equals(OrderStatus.CANCELLED)) {
            throw new BadRequestException("Order is already cancelled");
        }

        order.setStatus(OrderStatus.CANCELLED);
        Order updatedOrder = orderRepository.save(order);
        log.info("Order #{} successfully cancelled", orderId);

        // Send cancellation email
        emailService.sendOrderCancellationEmail(order.getUser().getEmail(), orderId);

        return convertToDTO(updatedOrder);
    }

    public List<OrderDTO> getOrderHistory(String username) {
        log.info("Fetching order history for user: {}", username);
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new ResourceNotFoundException("User not found"));

        List<Order> orders;
        if (user.getRole().equals(Role.ROLE_ADMIN)) {
            orders = orderRepository.findAllByOrderByOrderDateDesc();
        } else {
            orders = orderRepository.findByUserIdOrderByOrderDateDesc(user.getId());
        }

        return orders.stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    @Transactional
    public OrderDTO updateOrderStatus(Long orderId, OrderStatus status) {
        log.info("Admin updating status of order #{} to {}", orderId, status);
        Order order = orderRepository.findById(orderId)
                .orElseThrow(() -> new ResourceNotFoundException("Order not found with id: " + orderId));

        order.setStatus(status);
        Order updatedOrder = orderRepository.save(order);

        // Send email based on status if needed
        if (status.equals(OrderStatus.CANCELLED)) {
            emailService.sendOrderCancellationEmail(order.getUser().getEmail(), orderId);
        } else if (status.equals(OrderStatus.CONFIRMED)) {
            emailService.sendOrderConfirmationEmail(order.getUser().getEmail(), orderId, order.getTotalAmount().toString());
        }

        return convertToDTO(updatedOrder);
    }

    private OrderDTO convertToDTO(Order order) {
        List<OrderItemDTO> items = order.getOrderItems().stream().map(item ->
            OrderItemDTO.builder()
                    .id(item.getId())
                    .menuItemId(item.getMenuItem().getId())
                    .menuItemName(item.getMenuItem().getName())
                    .quantity(item.getQuantity())
                    .price(item.getPrice())
                    .build()
        ).collect(Collectors.toList());

        return OrderDTO.builder()
                .id(order.getId())
                .userId(order.getUser().getId())
                .username(order.getUser().getUsername())
                .orderDate(order.getOrderDate())
                .status(order.getStatus())
                .totalAmount(order.getTotalAmount())
                .address(order.getAddress())
                .phone(order.getPhone())
                .orderItems(items)
                .build();
    }
}
