package Food.App.demo.dto;

import lombok.*;
import java.math.BigDecimal;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CartItemDTO {
    private Long id;
    private Long menuItemId;
    private String menuItemName;
    private BigDecimal menuItemPrice;
    private String menuItemImageUrl;
    private int quantity;
}
