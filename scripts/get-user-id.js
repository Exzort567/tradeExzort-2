// ============================================
// STEP 1: GET YOUR USER ID
// Paste this in console first to get your user ID
// ============================================

(async function() {
  try {
    // Use the Supabase client from the page's window scope
    const supabaseModule = await import('/lib/supabase/client.ts');
    const supabase = supabaseModule.createClient();
    const { data, error } = await supabase.auth.getUser();
    
    if (error) {
      console.error('❌ Error:', error);
      return;
    }
    
    if (!data.user) {
      console.error('❌ No user logged in!');
      return;
    }
    
    console.log('✅ USER ID:', data.user.id);
    console.log('✅ EMAIL:', data.user.email);
    console.log('\n📋 Copy the User ID above and use it in the seed script!');
    
    // Copy to clipboard
    await navigator.clipboard.writeText(data.user.id);
    console.log('✅ User ID copied to clipboard!');
    
    return data.user.id;
  } catch (err) {
    console.error('❌ Error getting user:', err);
    console.log('\n⚠️ Alternative method: Check the Network tab for any API call and look for user.id in the response');
  }
})();
