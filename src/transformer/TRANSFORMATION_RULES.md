# Transformtion Rules

This covers known data issues from chaos response data and also contains the Transformation Rules for all the fields that are going to be used in data transformation functions.

1. `id`
   - May contain empty or null
   - String and [required]

2. `name`
   - May contain empty or null
   - Must be String and [required]

3. `currency`
   - May contain empty or null
   - if null set to "UNKNOWN"

4. `price`
   - May contain comma-separated string instead of a decimal
   - Parse to number; if number keep it; must be positive

5. `website`
   - Found multiple URLs in a string
   - if multiple urls in a string, take first one; If multiple in an array take first, if null/invalid URL/any other type set to null

6. `last_updated`
   - Invalid dates
   - Parse to date value; if future value, set to null; otherwise set to null;

7. `category`
   - May contain empty or null
   - if not invalid set to "null"

8. `commission_rate`
   - Sometimes Invalid percentage
   - > 1.0 then 1.0; < 0 then 0; otherwise null

9. `status`
   - Found 1 OR 0 OR "active/inactive"
   - If 1/"1" OR "active/Active" set to "active"; If 0/"0" OR "inactive/InActive" set to "inactive"; otherwise set to null

10. `contact_email`
    - Invalid email ids
    - email validation OR null

11. `tags`
    - Found tags in a string
    - if string with comma separated values, convert to an array; if array, keep it; otherwise null

12. `country_code`
    - Found 3 char instead of 2
    - Must be two letters (upper case); otherwise null

13. `created_at`
    - Some future values
    - Parse to date value; if future value, set to null; otherwise set to null

14. `provider_metadata.node_id`
    - Validate and keep it, [required]

15. `provider_metadata.checksum`
    - Validate and keep it, [required]