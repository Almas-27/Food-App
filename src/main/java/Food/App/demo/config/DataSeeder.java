package Food.App.demo.config;

import Food.App.demo.model.*;
import Food.App.demo.repository.MenuItemRepository;
import Food.App.demo.repository.RestaurantRepository;
import Food.App.demo.repository.UserRepository;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.math.BigDecimal;
import java.util.Arrays;

@Component
@Slf4j
public class DataSeeder implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RestaurantRepository restaurantRepository;

    @Autowired
    private MenuItemRepository menuItemRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        seedUsers();
        seedRestaurantsAndMenu();
    }

    private void seedUsers() {
        if (userRepository.count() == 0) {
            log.info("Seeding users...");
            
            User admin = User.builder()
                    .username("admin")
                    .password(passwordEncoder.encode("admin123"))
                    .email("admin@foodapp.com")
                    .role(Role.ROLE_ADMIN)
                    .build();
            userRepository.save(admin);

            User user = User.builder()
                    .username("user")
                    .password(passwordEncoder.encode("user123"))
                    .email("user@foodapp.com")
                    .role(Role.ROLE_USER)
                    .build();
            userRepository.save(user);

            log.info("Seeded admin (admin/admin123) and user (user/user123)");
        }
    }

    private void seedRestaurantsAndMenu() {
        if (restaurantRepository.count() == 0) {
            log.info("Seeding restaurants and menu items...");

            Restaurant r1 = Restaurant.builder()
                    .name("Pizza Palace")
                    .description("Authentic Italian thin-crust pizzas, garlic bread, and fresh salads.")
                    .address("123 Main St, New York")
                    .phone("+1 234-567-8901")
                    .imageUrl("https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=60")
                    .build();
            restaurantRepository.save(r1);

            MenuItem m1 = MenuItem.builder()
                    .name("Margherita Pizza")
                    .description("Classic pizza with fresh mozzarella, basil, and tomato sauce.")
                    .price(new BigDecimal("12.99"))
                    .imageUrl("https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=500&auto=format&fit=crop&q=60")
                    .category("Pizza")
                    .restaurant(r1)
                    .build();
            
            MenuItem m2 = MenuItem.builder()
                    .name("Pepperoni Feast Pizza")
                    .description("Double pepperoni, extra mozzarella cheese, and rich pizza sauce.")
                    .price(new BigDecimal("14.99"))
                    .imageUrl("https://images.unsplash.com/photo-1628840042765-356cda07504e?w=500&auto=format&fit=crop&q=60")
                    .category("Pizza")
                    .restaurant(r1)
                    .build();

            MenuItem m3 = MenuItem.builder()
                    .name("Garlic Breadsticks")
                    .description("Freshly baked breadsticks brushed with garlic butter and herbs.")
                    .price(new BigDecimal("5.99"))
                    .imageUrl("https://images.unsplash.com/photo-1544982503-9f984c14501a?w=500&auto=format&fit=crop&q=60")
                    .category("Sides")
                    .restaurant(r1)
                    .build();

            menuItemRepository.saveAll(Arrays.asList(m1, m2, m3));

            Restaurant r2 = Restaurant.builder()
                    .name("Burger Bistro")
                    .description("Gourmet burgers with premium beef patties, hand-cut fries, and milkshakes.")
                    .address("456 Broadway Ave, Chicago")
                    .phone("+1 987-654-3210")
                    .imageUrl("https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500&auto=format&fit=crop&q=60")
                    .build();
            restaurantRepository.save(r2);

            MenuItem m4 = MenuItem.builder()
                    .name("Classic Cheeseburger")
                    .description("Angus beef patty, cheddar, lettuce, tomato, pickles, and signature house sauce.")
                    .price(new BigDecimal("9.99"))
                    .imageUrl("https://images.unsplash.com/photo-1550547660-d9450f859349?w=500&auto=format&fit=crop&q=60")
                    .category("Burger")
                    .restaurant(r2)
                    .build();

            MenuItem m5 = MenuItem.builder()
                    .name("Bacon Avocado Burger")
                    .description("Smoked bacon, fresh avocado, swiss cheese, and garlic aioli.")
                    .price(new BigDecimal("11.99"))
                    .imageUrl("https://images.unsplash.com/photo-1586190848861-99aa4a171e90?w=500&auto=format&fit=crop&q=60")
                    .category("Burger")
                    .restaurant(r2)
                    .build();

            MenuItem m6 = MenuItem.builder()
                    .name("Truffle Parmesan Fries")
                    .description("Hand-cut fries tossed in truffle oil, fresh parmesan, and parsley.")
                    .price(new BigDecimal("4.99"))
                    .imageUrl("https://images.unsplash.com/photo-1573080496219-bb080dd4f877?w=500&auto=format&fit=crop&q=60")
                    .category("Sides")
                    .restaurant(r2)
                    .build();

            menuItemRepository.saveAll(Arrays.asList(m4, m5, m6));

            log.info("Seeded 2 restaurants and 6 menu items.");
        }
    }
}
