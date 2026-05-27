package com.tcs.complaint_service.feign;

import org.springframework.cloud.openfeign.FeignClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;

@FeignClient(name = "user-management-service")
public interface UserServiceClient {
    @GetMapping("/api/users/validate/{userId}")
    Boolean validateUser(@PathVariable("userId") Long userId);
}
