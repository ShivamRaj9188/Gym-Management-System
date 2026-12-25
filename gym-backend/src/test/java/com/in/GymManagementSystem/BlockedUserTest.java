package com.in.GymManagementSystem;

import com.in.GymManagementSystem.entity.User;
import com.in.GymManagementSystem.repository.UserRepository;
import com.in.GymManagementSystem.security.JwtUtil;
import com.in.GymManagementSystem.service.AdminUserService;
import com.in.GymManagementSystem.service.RefreshTokenService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class BlockedUserTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private UserRepository users;
    @Autowired private AdminUserService admin;
    @Autowired private RefreshTokenService sessions;
    @Autowired private JwtUtil jwt;

    @Test
    void blockingEndsAccessAndDeletingWorksAfterSignIn() throws Exception {
        User user = users.save(User.builder().username("block.test").password("x").role("USER").verified(true).build());
        sessions.createRefreshToken("block.test");
        String header = "Bearer " + jwt.generateToken("block.test", "USER");

        mockMvc.perform(get("/api/plans").header("Authorization", header)).andExpect(status().isOk());

        admin.unverifyUser(user.getId());
        mockMvc.perform(get("/api/plans").header("Authorization", header)).andExpect(status().is4xxClientError());

        sessions.createRefreshToken("block.test");
        admin.deleteUser(user.getId());
        users.flush();
        assertFalse(users.existsById(user.getId()));
    }
}
