# Connect the admin panel to Supabase

Do these once, signed in to the shop owner's Supabase account.

1. **Create a project.** Then open SQL Editor, paste all of `supabase/setup.sql`, and Run.
2. **Create the owner's login.** Authentication -> Users -> Add user -> Create new user.
   Enter their email and a password, and tick "Auto Confirm User".
3. **Make that login an admin.** In the SQL Editor run, with their email:

   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'owner@example.com';
   ```

4. **Turn off public sign-ups.** Authentication -> Sign In / Providers -> "Allow new users to sign up" off.
5. **Give the site the connection.** Project Settings -> API: copy the Project URL and the public
   anon (publishable) key. Put them in `.env.local` (see `.env.example`) and in
   run `npm run deploy` to build and upload the site to Cloudflare.

The owner then signs in at `/admin` to add, edit, hide or delete products.

**First visit:** open **Rates** and enter today's diamond rate per carat (natural and lab-grown) and
the gold, platinum and silver rates. On a product, each carat weight can have a typed price, or be left
empty so it is calculated: metal weight x metal rate + carat x diamond rate + making and other charges,
plus GST.

If `setup.sql` was run before, run it again to add the newer fields.

Not changed by the admin panel: the 3D pieces in the home page hero, the four-metal ring
and the ring configurator.
