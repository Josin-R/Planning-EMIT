// Models/DTOs/ApiResponse.cs
namespace EMIT_API.Models.DTOs
{
    public class ApiResponse<T>
    {
        public bool Success { get; set; }
        public T? Data { get; set; }
        public string? Message { get; set; }
        public int? Count { get; set; }

        public static ApiResponse<T> Ok(T data, string? message = null)
        {
            return new ApiResponse<T>
            {
                Success = true,
                Data = data,
                Message = message
            };
        }

        public static ApiResponse<object> Error(string message)
        {
            return new ApiResponse<object>
            {
                Success = false,
                Message = message
            };
        }
    }
}