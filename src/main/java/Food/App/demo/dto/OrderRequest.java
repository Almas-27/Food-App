package Food.App.demo.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
public class OrderRequest {

    @NotBlank(message = "Delivery address is required")
    private String address;

    @NotBlank(message = "Phone number is required")
    private String phone;
}
