UPDATE suppliers
SET supplied_products = CASE
    WHEN jsonb_typeof((supplied_products #>> '{}')::jsonb) = 'array'
        THEN (supplied_products #>> '{}')::jsonb
    ELSE '[]'::jsonb
END
WHERE jsonb_typeof(supplied_products) = 'string';
