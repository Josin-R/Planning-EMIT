using Microsoft.AspNetCore.Mvc;

namespace EMIT_API.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class TestController : ControllerBase
    {
        [HttpGet]
        public IActionResult Get()
        {
            return Ok(new { message = "API EMIT fonctionne correctement !", date = DateTime.Now });
        }
    }
}