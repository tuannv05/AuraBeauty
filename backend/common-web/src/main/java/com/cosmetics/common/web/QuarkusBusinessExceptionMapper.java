package com.cosmetics.common.web;

import jakarta.ws.rs.core.MediaType;
import jakarta.ws.rs.core.Response;
import jakarta.ws.rs.ext.ExceptionMapper;
import jakarta.ws.rs.ext.Provider;

/**
 * Quarkus REST exception mapper translating {@link BusinessException} into its proper HTTP status code.
 */
@Provider
public class QuarkusBusinessExceptionMapper implements ExceptionMapper<BusinessException> {
    @Override
    public Response toResponse(BusinessException ex) {
        int status = ex.getStatusCode() >= 400 ? ex.getStatusCode() : 400;
        return Response.status(status)
                .type(MediaType.APPLICATION_JSON)
                .entity(ApiResponse.error(ex.getMessage(), ex.getErrorCode()))
                .build();
    }
}
