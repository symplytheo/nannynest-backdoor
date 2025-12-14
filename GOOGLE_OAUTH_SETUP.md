# Google OAuth Setup Guide

Follow these steps to enable Google Sign-In for NannyNest.

## Step 1: Create Google Cloud Project

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Click "Select a project" → "New Project"
3. Name it "NannyNest" (or your preferred name)
4. Click "Create"

## Step 2: Enable Google+ API

1. In your project dashboard, go to "APIs & Services" → "Library"
2. Search for "Google+ API"
3. Click on it and press "Enable"

## Step 3: Configure OAuth Consent Screen

1. Go to "APIs & Services" → "OAuth consent screen"
2. Select "External" user type (unless you have a Google Workspace)
3. Click "Create"

Fill in the required information:

- **App name**: NannyNest
- **User support email**: Your email
- **Developer contact**: Your email

4. Click "Save and Continue"
5. On Scopes page, click "Add or Remove Scopes"
6. Select:
   - `userinfo.email`
   - `userinfo.profile`
7. Click "Save and Continue"
8. Add test users if in testing mode
9. Click "Save and Continue"

## Step 4: Create OAuth Credentials

1. Go to "APIs & Services" → "Credentials"
2. Click "Create Credentials" → "OAuth client ID"
3. Select "Web application"
4. Name it "NannyNest Web Client"

5. Add Authorized JavaScript origins:

   ```
   http://localhost:3000
   ```

6. Add Authorized redirect URIs:

   ```
   http://localhost:3000/auth/google/callback
   ```

7. Click "Create"

## Step 5: Copy Credentials to .env

You'll see a dialog with:

- **Client ID**: Copy this
- **Client Secret**: Copy this

Update your `.env` file:

```env
GOOGLE_CLIENT_ID="your-actual-client-id-here.apps.googleusercontent.com"
GOOGLE_CLIENT_SECRET="your-actual-client-secret-here"
GOOGLE_CALLBACK_URL="http://localhost:3000/auth/google/callback"
```

## Step 6: Test Google OAuth

### Option 1: Browser

1. Navigate to: `http://localhost:3000/auth/google`
2. You should be redirected to Google's consent screen
3. Sign in with your Google account
4. You'll be redirected back with user data

### Option 2: Using curl (to see the redirect)

```bash
curl -v http://localhost:3000/auth/google
```

## Production Setup

For production, you'll need to:

1. **Update Authorized Origins**:

   ```
   https://your-domain.com
   https://api.your-domain.com
   ```

2. **Update Redirect URIs**:

   ```
   https://your-domain.com/auth/google/callback
   https://api.your-domain.com/auth/google/callback
   ```

3. **Update .env for production**:

   ```env
   GOOGLE_CALLBACK_URL="https://api.your-domain.com/auth/google/callback"
   ```

4. **Verify OAuth Consent Screen**:
   - Submit for verification if needed
   - Add privacy policy URL
   - Add terms of service URL

## Frontend Integration

### For React/Next.js Frontend

When you build the frontend, the flow will be:

1. **User clicks "Sign in with Google"**
2. **Frontend redirects to**: `http://localhost:3000/auth/google`
3. **User authenticates with Google**
4. **Backend redirects to frontend with tokens** (you'll need to update the callback to redirect to frontend URL with tokens)

Example callback modification in `auth.controller.ts`:

```typescript
@Get('google/callback')
@UseGuards(GoogleAuthGuard)
async googleAuthCallback(@Req() req, @Res() res: Response) {
  const result = await this.authService.googleLogin(req.user);

  // Redirect to frontend with tokens
  const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3001';
  res.redirect(
    `${frontendUrl}/auth/callback?` +
    `token=${result.accessToken}&` +
    `refreshToken=${result.refreshToken}`
  );
}
```

## Troubleshooting

### Error: "redirect_uri_mismatch"

- Double-check the redirect URI in Google Console matches exactly
- Make sure there's no trailing slash difference
- Wait a few minutes after adding URIs for changes to propagate

### Error: "Access blocked: NannyNest has not completed the Google verification"

- Your app is in testing mode
- Add your email as a test user in OAuth consent screen
- Or publish the app (requires verification for production)

### Error: "invalid_client"

- Client ID or Secret is incorrect
- Check .env file for typos
- Make sure you're using the correct credentials

## Security Best Practices

1. ✅ Never commit `.env` file to version control
2. ✅ Use environment-specific credentials
3. ✅ Rotate client secrets periodically
4. ✅ Monitor OAuth usage in Google Console
5. ✅ Implement rate limiting on auth endpoints
6. ✅ Add CSRF protection

## Testing Checklist

- [ ] Google OAuth redirects correctly
- [ ] User can sign in with Google
- [ ] User data is saved to database
- [ ] JWT tokens are generated
- [ ] Refresh token works
- [ ] User can access protected routes

---

**Need Help?**

- [Google OAuth Documentation](https://developers.google.com/identity/protocols/oauth2)
- [Passport Google OAuth Strategy](http://www.passportjs.org/packages/passport-google-oauth20/)
