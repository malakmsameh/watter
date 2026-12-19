<?php

namespace Tests\Feature;

use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Auth;
use Tests\TestCase;

class LocalePreferenceTest extends TestCase
{
    use RefreshDatabase;

    public function test_a_new_visitor_uses_arabic_and_cannot_switch_to_english(): void
    {
        $this->getJson('/api/preferences/locale')
            ->assertOk()
            ->assertJson(['locale' => 'ar', 'authenticated' => false])
            ->assertHeader('Content-Language', 'ar');

        $this->getJson('/api/preferences/locale', ['X-Locale' => 'en'])
            ->assertOk()
            ->assertJson(['locale' => 'ar', 'authenticated' => false])
            ->assertHeader('Content-Language', 'ar');

        $this->putJson('/api/preferences/locale', ['locale' => 'en'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('locale');

        $this->getJson('/api/preferences/locale')
            ->assertOk()
            ->assertJson(['locale' => 'ar', 'authenticated' => false]);
    }

    public function test_authenticated_accounts_remain_in_arabic(): void
    {
        $account = User::factory()->create(['preferred_locale' => 'ar']);
        $this->actingAs($account, 'web')
            ->getJson('/api/preferences/locale')
            ->assertOk()
            ->assertJson(['locale' => 'ar', 'authenticated' => true])
            ->assertHeader('Content-Language', 'ar');

        $this->putJson('/api/preferences/locale', ['locale' => 'ar'])
            ->assertOk()
            ->assertJson(['locale' => 'ar', 'authenticated' => true]);

        $this->putJson('/api/preferences/locale', ['locale' => 'en'])
            ->assertUnprocessable()->assertJsonValidationErrors('locale');

        $this->assertDatabaseHas('users', ['id' => $account->id, 'preferred_locale' => 'ar']);
    }

    public function test_guest_keeps_selected_locale_after_account_logout(): void
    {
        $user = User::factory()->create(['preferred_locale' => 'ar']);

        $this->actingAs($user, 'web')
            ->getJson('/api/preferences/locale')
            ->assertJson(['locale' => 'ar', 'authenticated' => true]);

        $this->putJson('/api/preferences/locale', ['locale' => 'ar'])
            ->assertJson(['locale' => 'ar', 'authenticated' => true]);

        auth()->guard('web')->logout();

        $this->getJson('/api/preferences/locale')
            ->assertOk()
            ->assertJson(['locale' => 'ar', 'authenticated' => false]);
    }

    public function test_invalid_locale_is_rejected(): void
    {
        $this->putJson('/api/preferences/locale', ['locale' => 'fr'])
            ->assertUnprocessable()
            ->assertJsonValidationErrors('locale')
            ->assertJsonPath('errors.locale.0', 'القيمة المحددة لـ اللغة غير صالحة.');
    }
}
