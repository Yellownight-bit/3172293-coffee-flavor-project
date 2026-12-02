UPDATE suppliers s
SET supplied_products = COALESCE(
    (
        SELECT jsonb_agg(DISTINCT
            CASE item
                WHEN 'coffee' THEN 'Bebidas'
                WHEN 'milk' THEN 'Bebidas'
                WHEN 'fruits' THEN 'Bebidas'
                WHEN 'desserts' THEN 'Postres'
                WHEN 'sugar' THEN 'Postres'
                WHEN 'bread' THEN 'Comidas rápidas'
                ELSE item
            END
        )
        FROM jsonb_array_elements_text(s.supplied_products) AS item
    ),
    '[]'::jsonb
)
WHERE jsonb_typeof(s.supplied_products) = 'array';
