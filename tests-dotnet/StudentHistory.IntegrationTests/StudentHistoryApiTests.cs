using System.Net;
using System.Text.Json;
using Xunit;

[assembly: CollectionBehavior(DisableTestParallelization = true)]

namespace StudentHistory.IntegrationTests;

public class StudentHistoryApiTests
{
    private static readonly Uri BaseAddress = new(
        Environment.GetEnvironmentVariable("STUDENT_HISTORY_BASE_URL")
        ?? "http://127.0.0.1:8000");

    [Fact]
    public async Task RootRedirectsToStaticPage()
    {
        using var client = CreateClient(allowAutoRedirect: false);

        using var response = await client.GetAsync("/");

        Assert.Equal(HttpStatusCode.TemporaryRedirect, response.StatusCode);
        Assert.Equal("/static/index.html", response.Headers.Location?.OriginalString);
    }

    [Fact]
    public async Task StaticPageContainsStudentHistoryDashboard()
    {
        using var client = CreateClient();

        using var response = await client.GetAsync("/static/index.html");
        var html = await response.Content.ReadAsStringAsync();

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains("Student history", html);
        Assert.Contains("history-list", html);
        Assert.Contains("year-filter", html);
    }

    [Fact]
    public async Task ActivitiesEndpointReturnsConfiguredActivity()
    {
        using var client = CreateClient();

        using var response = await client.GetAsync("/activities");
        using var content = JsonDocument.Parse(await response.Content.ReadAsStringAsync());

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.True(content.RootElement.TryGetProperty("Chess Club", out var chessClub));
        Assert.True(chessClub.TryGetProperty("description", out _));
        Assert.True(chessClub.TryGetProperty("schedule", out _));
        Assert.True(chessClub.TryGetProperty("participants", out var participants));
        Assert.True(participants.GetArrayLength() > 0);
    }

    [Fact]
    public async Task SignupAddsStudentToExistingActivity()
    {
        using var client = CreateClient();
        var email = $"xunit-{Guid.NewGuid():N}@mergington.edu";
        var path = $"/activities/{Uri.EscapeDataString("Chess Club")}/signup?email={Uri.EscapeDataString(email)}";

        using var response = await client.PostAsync(path, content: null);
        using var content = JsonDocument.Parse(await response.Content.ReadAsStringAsync());
        using var activitiesResponse = await client.GetAsync("/activities");
        using var activities = JsonDocument.Parse(await activitiesResponse.Content.ReadAsStringAsync());
        var participants = activities.RootElement
            .GetProperty("Chess Club")
            .GetProperty("participants");

        Assert.Equal(HttpStatusCode.OK, response.StatusCode);
        Assert.Contains(email, content.RootElement.GetProperty("message").GetString());
        Assert.Contains(
            participants.EnumerateArray().Select(participant => participant.GetString()),
            participant => participant == email);
    }

    [Fact]
    public async Task SignupForUnknownActivityReturnsNotFound()
    {
        using var client = CreateClient();

        using var response = await client.PostAsync(
            "/activities/Unknown%20Activity/signup?email=student%40mergington.edu",
            content: null);
        using var content = JsonDocument.Parse(await response.Content.ReadAsStringAsync());

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("Activity not found", content.RootElement.GetProperty("detail").GetString());
    }

    private static HttpClient CreateClient(bool allowAutoRedirect = true)
    {
        return new HttpClient(new HttpClientHandler
        {
            AllowAutoRedirect = allowAutoRedirect,
        })
        {
            BaseAddress = BaseAddress,
        };
    }
}
