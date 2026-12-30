-- Completa exclusivamente endereços ausentes nos pedidos fictícios gerados pela versão inicial.
UPDATE orders
SET details = json_set(
  details,
  '$.fulfillment', 'Delivery',
  '$.address', CASE (CAST(substr(request_key, 6) AS INTEGER) / 3) % 3
    WHEN 0 THEN 'Rua das Flores, 120, Centro'
    WHEN 1 THEN 'Avenida Brasil, 450, Jardim América'
    ELSE 'Rua do Sol, 78, Vila Nova'
  END
)
WHERE request_key = 'seed-' || CAST(CAST(substr(request_key, 6) AS INTEGER) AS TEXT)
  AND channel = 'Delivery'
  AND json_extract(details, '$.customer') = 'Cliente demonstrativo'
  AND COALESCE(json_extract(details, '$.address'), '') = '';
