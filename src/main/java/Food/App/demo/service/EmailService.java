package Food.App.demo.service;

import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@Slf4j
public class EmailService {

    @Autowired(required = false)
    private JavaMailSender mailSender;

    public void sendEmail(String to, String subject, String body) {
        if (mailSender == null) {
            log.warn("JavaMailSender is not configured. Logging email instead:\nTo: {}\nSubject: {}\nBody: {}", to, subject, body);
            return;
        }

        try {
            SimpleMailMessage message = new SimpleMailMessage();
            message.setTo(to);
            message.setSubject(subject);
            message.setText(body);
            message.setFrom("no-reply@foodapp.com");
            mailSender.send(message);
            log.info("Email successfully sent to {}", to);
        } catch (Exception e) {
            log.error("Failed to send email to {}. Error: {}. Logging email instead:\nSubject: {}\nBody: {}", to, e.getMessage(), subject, body);
        }
    }

    public void sendRegistrationEmail(String toEmail, String username) {
        String subject = "Welcome to FoodApp!";
        String body = String.format("Hello %s,\n\nThank you for registering on FoodApp. Your account has been successfully created.\n\nHappy Ordering!\n\nBest regards,\nFoodApp Team", username);
        sendEmail(toEmail, subject, body);
    }

    public void sendOrderConfirmationEmail(String toEmail, Long orderId, String totalAmount) {
        String subject = String.format("Order Confirmed - FoodApp #%d", orderId);
        String body = String.format("Hello,\n\nYour order #%d has been successfully placed. Total amount: $%s.\n\nThank you for ordering with us!\n\nBest regards,\nFoodApp Team", orderId, totalAmount);
        sendEmail(toEmail, subject, body);
    }

    public void sendOrderCancellationEmail(String toEmail, Long orderId) {
        String subject = String.format("Order Cancelled - FoodApp #%d", orderId);
        String body = String.format("Hello,\n\nYour order #%d has been cancelled successfully.\n\nWe hope to serve you again soon.\n\nBest regards,\nFoodApp Team", orderId);
        sendEmail(toEmail, subject, body);
    }
}
