<?php
/**
 * Plugin Name: Wedding Gifts Registry
 * Description: WordPress-hosted wedding registry with Mercado Pago checkout.
 * Version: 1.0.1
 * Requires at least: 6.0
 * Requires PHP: 7.4
 */

if (!defined('ABSPATH')) {
    exit;
}

function wgr_gifts(): array
{
    return [
        [
            'id' => 'sandbox-one-peso',
            'names' => ['es-AR' => 'Regalo de prueba (ARS 1)', 'en' => 'Test gift (ARS 1)'],
            'descriptions' => [
                'es-AR' => 'Regalo temporal para probar un pago real de producción por ARS 1.',
                'en' => 'Temporary item for testing a real ARS 1 production payment.',
            ],
            'imageUrl' => home_url('/wedding-gifts/gifts.png'),
            'price' => 1,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => true,
            'inventoryType' => 'UNLIMITED',
            'category' => 'TESTING',
            'displayOrder' => 0,
        ],
        [
            'id' => 'nuestros-rituales-de-cada-manana',
            'names' => ['es-AR' => 'Nuestros rituales de cada mañana', 'en' => 'Our morning rituals'],
            'descriptions' => [
                'es-AR' => 'Para una cafetera, accesorios y muchos desayunos juntos.',
                'en' => 'For a coffee maker, accessories, and many breakfasts together.',
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1200&q=80',
            'price' => 80000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'HOME',
            'displayOrder' => 1,
        ],
        [
            'id' => 'televisor-samsung-80-para-el-novio',
            'names' => ['es-AR' => 'Un televisor Samsung de 80 pulgadas para el novio', 'en' => 'An 80-inch Samsung TV for the groom'],
            'descriptions' => [
                'es-AR' => 'Porque la play se disfruta mejor cuando la pantalla ocupa toda la pared. ¡Ayudanos a cumplir este pequeño sueño tecnológico!',
                'en' => 'Because video games are better when the screen takes up the whole wall. Help us make this little tech dream come true!',
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=1200&q=80',
            'price' => 100000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'JOKES',
            'displayOrder' => 2,
        ],
        [
            'id' => 'una-noche-de-cultura',
            'names' => ['es-AR' => 'Una noche de cultura', 'en' => 'A night of culture'],
            'descriptions' => [
                'es-AR' => 'Teatro, recitales, espectáculos y nuevas experiencias.',
                'en' => 'Theater, concerts, shows, and new experiences.',
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1503095396549-807759245b35?auto=format&fit=crop&w=1200&q=80',
            'price' => 150000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'EXPERIENCES',
            'displayOrder' => 3,
        ],
        [
            'id' => 'nuestra-historia-en-fotografias',
            'names' => ['es-AR' => 'Nuestra historia en fotografías', 'en' => 'Our story in photographs'],
            'descriptions' => [
                'es-AR' => 'Un álbum de fotos para conservar nuestros recuerdos favoritos.',
                'en' => 'A photo album to keep our favorite memories.',
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?auto=format&fit=crop&w=1200&q=80',
            'price' => 200000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'MEMORIES',
            'displayOrder' => 4,
        ],
        [
            'id' => 'mesitas-de-noche-para-toda-la-vida',
            'names' => ['es-AR' => 'Mesitas de noche para toda la vida', 'en' => 'Nightstands for a lifetime'],
            'descriptions' => [
                'es-AR' => 'Para acompañar nuestra cama y tener siempre a mano esos pequeños detalles de cada noche: un libro, una lámpara, el celular y, por supuesto, el despertador que seguramente vamos a ignorar.',
                'en' => 'To go alongside our bed and keep those little nightly essentials always within reach: a book, a lamp, a cell phone, and—of course—the alarm clock that we’ll almost certainly ignore.',
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
            'price' => 400000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'HOME',
            'displayOrder' => 5,
        ],
        [
            'id' => 'nuestro-primer-sofa',
            'names' => ['es-AR' => 'Nuestro primer sofá', 'en' => 'Our first sofa'],
            'descriptions' => [
                'es-AR' => 'Una contribución para ese lugar donde veremos películas, recibiremos visitas y probablemente nos quedaremos dormidos.',
                'en' => "A contribution toward the place where we'll watch movies, welcome guests, and probably fall asleep.",
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?auto=format&fit=crop&w=1200&q=80',
            'price' => 600000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'HOME',
            'displayOrder' => 6,
        ],
        [
            'id' => 'nuestra-boda-para-siempre',
            'names' => ['es-AR' => 'Nuestra boda para siempre', 'en' => 'Our wedding, forever'],
            'descriptions' => [
                'es-AR' => 'Para conservar cada abrazo, cada sonrisa y cada momento de nuestro gran día en fotografías y video.',
                'en' => 'To preserve every hug, smile, and moment of our big day in photos and video.',
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80',
            'price' => 800000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'MEMORIES',
            'displayOrder' => 7,
        ],
        [
            'id' => 'una-cama-para-toda-la-vida',
            'names' => ['es-AR' => 'Una cama para toda la vida', 'en' => 'A bed for a lifetime'],
            'descriptions' => [
                'es-AR' => 'Una contribución para nuestro futuro sommier y colchón.',
                'en' => 'A contribution toward our future bed frame and mattress.',
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1200&q=80',
            'price' => 1200000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'HOME',
            'displayOrder' => 8,
        ],
        [
            'id' => 'una-escapada-de-fin-de-semana',
            'names' => ['es-AR' => 'Una escapada de fin de semana', 'en' => 'A weekend getaway'],
            'descriptions' => [
                'es-AR' => 'Dos noches para desconectarnos, descansar y disfrutar juntos.',
                'en' => 'Two nights to unplug, relax, and enjoy time together.',
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?auto=format&fit=crop&w=1200&q=80',
            'price' => 1500000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'EXPERIENCES',
            'displayOrder' => 9,
        ],
        [
            'id' => 'nuestra-luna-de-miel',
            'names' => ['es-AR' => 'Nuestra luna de miel', 'en' => 'Our honeymoon'],
            'descriptions' => [
                'es-AR' => 'Una contribución para hacer posible nuestro viaje: pasajes, alojamiento, comidas, transporte y aventuras.',
                'en' => 'A contribution toward our trip: flights, accommodation, meals, transportation, and adventures.',
            ],
            'imageUrl' => 'https://images.unsplash.com/photo-1519046904884-53103b34b206?auto=format&fit=crop&w=1200&q=80',
            'price' => 250000,
            'initialQuantity' => 0,
            'availability' => null,
            'isActive' => true,
            'isTestOnly' => false,
            'inventoryType' => 'UNLIMITED',
            'category' => 'HONEYMOON',
            'displayOrder' => 10,
        ],
    ];
}

function wgr_provider_request(string $path, array $args)
{
    $access_token = get_option('wgr_mp_access_token', '');
    if (!is_string($access_token) || $access_token === '') {
        return new WP_Error('wgr_not_configured', 'Mercado Pago is not configured.', ['status' => 503]);
    }

    $args['headers'] = array_merge(
        $args['headers'] ?? [],
        ['Authorization' => 'Bearer ' . $access_token, 'Accept' => 'application/json']
    );
    $response = wp_remote_request('https://api.mercadopago.com' . $path, $args);
    if (is_wp_error($response)) {
        error_log('Wedding Gifts Registry Mercado Pago request failed: ' . $response->get_error_message());
        return new WP_Error('wgr_provider_unavailable', 'Could not contact Mercado Pago.', ['status' => 502]);
    }

    $status = wp_remote_retrieve_response_code($response);
    if ($status < 200 || $status >= 300) {
        error_log('Wedding Gifts Registry Mercado Pago returned HTTP ' . $status . '.');
        return new WP_Error('wgr_provider_error', 'Mercado Pago could not process the request.', ['status' => 502]);
    }

    $body = json_decode(wp_remote_retrieve_body($response), true);
    if (!is_array($body)) {
        return new WP_Error('wgr_invalid_provider_response', 'Mercado Pago returned an invalid response.', ['status' => 502]);
    }

    return $body;
}

function wgr_checkout_rate_limit()
{
    $remote_address = isset($_SERVER['REMOTE_ADDR'])
        ? sanitize_text_field(wp_unslash($_SERVER['REMOTE_ADDR']))
        : '';
    if ($remote_address === '') {
        return new WP_Error('wgr_rate_limit_unavailable', 'Checkout is temporarily unavailable.', ['status' => 503]);
    }

    $key = 'wgr_checkout_' . hash('sha256', $remote_address);
    $count = (int) get_transient($key);
    if ($count >= 20) {
        return new WP_Error('wgr_rate_limited', 'Too many checkout attempts. Please try again shortly.', ['status' => 429]);
    }
    set_transient($key, $count + 1, MINUTE_IN_SECONDS);
    return true;
}

function wgr_create_checkout(WP_REST_Request $request)
{
    $params = $request->get_json_params();
    if (!is_array($params)) {
        return new WP_Error('wgr_invalid_request', 'Invalid checkout request.', ['status' => 400]);
    }

    $attempt_id = isset($params['attemptId']) ? sanitize_text_field($params['attemptId']) : '';
    $gift_id = isset($params['giftId']) ? sanitize_key($params['giftId']) : '';
    $guest_email = isset($params['guestEmail']) ? sanitize_email($params['guestEmail']) : '';
    $language = isset($params['language']) && $params['language'] === 'en' ? 'en' : 'es';
    if (!wp_is_uuid($attempt_id, 4) || !is_email($guest_email)) {
        return new WP_Error('wgr_invalid_request', 'Enter a valid email address.', ['status' => 400]);
    }

    $gift = null;
    foreach (wgr_gifts() as $candidate) {
        if ($candidate['id'] === $gift_id) {
            $gift = $candidate;
            break;
        }
    }
    if ($gift === null) {
        return new WP_Error('wgr_invalid_gift', 'The selected gift is not available.', ['status' => 404]);
    }

    $rate_limit = wgr_checkout_rate_limit();
    if (is_wp_error($rate_limit)) {
        return $rate_limit;
    }

    $return_url = home_url('/wedding-gifts/');
    $order = wgr_provider_request('/v1/orders', [
        'method' => 'POST',
        'timeout' => 20,
        'headers' => [
            'Content-Type' => 'application/json',
            'X-Idempotency-Key' => $attempt_id,
        ],
        'body' => wp_json_encode([
            'type' => 'online',
            'processing_mode' => 'manual',
            'total_amount' => number_format((float) $gift['price'], 2, '.', ''),
            'external_reference' => $attempt_id,
            'payer' => ['email' => $guest_email],
            'items' => [[
                'title' => $gift['names'][$language === 'en' ? 'en' : 'es-AR'],
                'quantity' => 1,
                'unit_price' => number_format((float) $gift['price'], 2, '.', ''),
            ]],
            'config' => [
                'online' => [
                    'success_url' => add_query_arg(['payment' => 'success', 'order' => $attempt_id], $return_url),
                    'failure_url' => add_query_arg(['payment' => 'failed', 'order' => $attempt_id], $return_url),
                    'pending_url' => add_query_arg(['payment' => 'pending', 'order' => $attempt_id], $return_url),
                    'auto_return' => 'approved',
                ],
            ],
        ]),
    ]);

    if (is_wp_error($order)) {
        return $order;
    }
    if (empty($order['id']) || empty($order['checkout_url']) || !filter_var($order['checkout_url'], FILTER_VALIDATE_URL)) {
        return new WP_Error('wgr_invalid_checkout_response', 'Mercado Pago returned an invalid checkout link.', ['status' => 502]);
    }

    $expires = time() + DAY_IN_SECONDS;
    $signed_data = $attempt_id . '|' . $order['id'] . '|' . $expires;
    $status_token = $expires . '.' . hash_hmac('sha256', $signed_data, wp_salt('auth'));

    return rest_ensure_response([
        'checkoutUrl' => esc_url_raw($order['checkout_url']),
        'providerOrderId' => sanitize_text_field($order['id']),
        'statusToken' => $status_token,
    ]);
}

function wgr_payment_status(WP_REST_Request $request)
{
    $params = $request->get_json_params();
    if (!is_array($params)) {
        return new WP_Error('wgr_invalid_request', 'Invalid payment status request.', ['status' => 400]);
    }

    $attempt_id = isset($params['attemptId']) ? sanitize_text_field($params['attemptId']) : '';
    $provider_order_id = isset($params['providerOrderId']) ? sanitize_text_field($params['providerOrderId']) : '';
    $status_token = isset($params['statusToken']) ? sanitize_text_field($params['statusToken']) : '';
    if (!wp_is_uuid($attempt_id, 4) || $provider_order_id === '' || !preg_match('/^(\d+)\.([a-f0-9]{64})$/', $status_token, $matches)) {
        return new WP_Error('wgr_invalid_request', 'Payment verification details are invalid.', ['status' => 400]);
    }

    $expires = (int) $matches[1];
    if ($expires < time() || $expires > time() + DAY_IN_SECONDS + 60) {
        return new WP_Error('wgr_expired_verification', 'Payment verification has expired.', ['status' => 410]);
    }
    $signed_data = $attempt_id . '|' . $provider_order_id . '|' . $expires;
    $expected_token = hash_hmac('sha256', $signed_data, wp_salt('auth'));
    if (!hash_equals($expected_token, $matches[2])) {
        return new WP_Error('wgr_invalid_request', 'Payment verification details are invalid.', ['status' => 403]);
    }

    $order = wgr_provider_request('/v1/orders/' . rawurlencode($provider_order_id), [
        'method' => 'GET',
        'timeout' => 20,
    ]);
    if (is_wp_error($order)) {
        return $order;
    }

    $gift = null;
    foreach (wgr_gifts() as $candidate) {
        if (($order['external_reference'] ?? '') === $attempt_id &&
            (float) ($order['total_amount'] ?? -1) === (float) $candidate['price'] &&
            ($order['currency'] ?? '') === 'ARS') {
            $gift = $candidate;
            break;
        }
    }
    if ($gift === null) {
        return new WP_Error('wgr_order_mismatch', 'The payment could not be matched to this gift.', ['status' => 404]);
    }

    $payments = $order['transactions']['payments'] ?? [];
    $provider_status = is_array($payments) && isset($payments[0]['status'])
        ? strtolower((string) $payments[0]['status'])
        : strtolower((string) ($order['status'] ?? 'pending'));
    $status_map = [
        'approved' => 'APPROVED',
        'processed' => 'APPROVED',
        'rejected' => 'FAILED',
        'cancelled' => 'CANCELLED',
        'refunded' => 'REFUNDED',
        'charged_back' => 'REFUNDED',
    ];

    return rest_ensure_response([
        'status' => $status_map[$provider_status] ?? 'PENDING',
        'giftName' => $gift['names'],
    ]);
}

add_action('rest_api_init', function () {
    register_rest_route('wedding-registry/v1', '/gifts', [
        'methods' => WP_REST_Server::READABLE,
        'callback' => function () {
            return rest_ensure_response(wgr_gifts());
        },
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('wedding-registry/v1', '/checkout', [
        'methods' => WP_REST_Server::CREATABLE,
        'callback' => 'wgr_create_checkout',
        'permission_callback' => '__return_true',
    ]);
    register_rest_route('wedding-registry/v1', '/payment-status', [
        'methods' => WP_REST_Server::CREATABLE,
        'callback' => 'wgr_payment_status',
        'permission_callback' => '__return_true',
    ]);
});

function wgr_enqueue_assets(): void
{
    $manifest_path = plugin_dir_path(__FILE__) . 'dist/manifest.json';
    if (!is_readable($manifest_path)) {
        return;
    }
    $manifest = json_decode(file_get_contents($manifest_path), true);
    $entry = is_array($manifest) ? ($manifest['index.html'] ?? null) : null;
    if (!is_array($entry) || empty($entry['file'])) {
        error_log('Wedding Gifts Registry: the compiled asset manifest is invalid.');
        return;
    }

    foreach (($entry['css'] ?? []) as $index => $css_file) {
        wp_enqueue_style(
            'wedding-gifts-registry-' . $index,
            plugins_url('dist/' . $css_file, __FILE__),
            [],
            '1.0.1'
        );
    }

    wp_enqueue_script(
        'wedding-gifts-registry',
        plugins_url('dist/' . $entry['file'], __FILE__),
        [],
        '1.0.1',
        true
    );
    wp_add_inline_script(
        'wedding-gifts-registry',
        'window.WEDDING_REGISTRY_CONFIG = ' . wp_json_encode([
            'apiBaseUrl' => untrailingslashit(rest_url('wedding-registry/v1')),
            'assetBaseUrl' => trailingslashit(plugins_url('dist/', __FILE__)),
        ]) . ';',
        'before'
    );
}

add_action('wp_enqueue_scripts', function () {
    if (!is_singular()) {
        return;
    }
    $post = get_post();
    if ($post && has_shortcode($post->post_content, 'wedding_gifts_registry')) {
        wgr_enqueue_assets();
    }
});

add_filter('script_loader_tag', function ($tag, $handle) {
    if ($handle === 'wedding-gifts-registry') {
        return str_replace('<script ', '<script type="module" ', $tag);
    }
    return $tag;
}, 10, 2);

add_shortcode('wedding_gifts_registry', function () {
    $manifest_path = plugin_dir_path(__FILE__) . 'dist/manifest.json';
    if (!is_readable($manifest_path)) {
        return '<p>Wedding Gifts Registry is not built yet. Please reinstall the compiled plugin package.</p>';
    }
    return '<div id="root"></div>';
});

add_action('admin_menu', function () {
    add_options_page(
        'Wedding Gifts Registry',
        'Wedding Gifts Registry',
        'manage_options',
        'wedding-gifts-registry',
        'wgr_render_settings'
    );
});

function wgr_render_settings(): void
{
    if (!current_user_can('manage_options')) {
        return;
    }
    $configured = get_option('wgr_mp_access_token', '') !== '';
    ?>
    <div class="wrap">
        <h1>Wedding Gifts Registry</h1>
        <?php if (isset($_GET['settings-updated'])) : ?>
            <div class="notice notice-success is-dismissible"><p>Settings saved.</p></div>
        <?php endif; ?>
        <p>Enter the Mercado Pago production Access Token. The token is stored in this WordPress site's options and is never sent to visitors.</p>
        <p><strong>Status:</strong> <?php echo $configured ? 'Access Token configured' : 'Access Token required'; ?></p>
        <form method="post" action="<?php echo esc_url(admin_url('admin-post.php')); ?>">
            <input type="hidden" name="action" value="wgr_save_settings">
            <?php wp_nonce_field('wgr_save_settings'); ?>
            <table class="form-table" role="presentation">
                <tr>
                    <th scope="row"><label for="wgr_mp_access_token">Mercado Pago Access Token</label></th>
                    <td>
                        <input id="wgr_mp_access_token" name="wgr_mp_access_token" type="password" class="regular-text" autocomplete="new-password">
                        <p class="description"><?php echo $configured ? 'A token is saved. Leave this blank to keep it unchanged.' : 'Paste the production Access Token. Do not use the Public Key, Client ID, or Client Secret.'; ?></p>
                    </td>
                </tr>
                <tr>
                    <th scope="row">Remove saved token</th>
                    <td><label><input type="checkbox" name="remove_access_token" value="1"> Clear the saved token</label></td>
                </tr>
            </table>
            <?php submit_button('Save settings'); ?>
        </form>
    </div>
    <?php
}

add_action('admin_post_wgr_save_settings', function () {
    if (!current_user_can('manage_options')) {
        wp_die('You are not allowed to manage these settings.', '', ['response' => 403]);
    }
    check_admin_referer('wgr_save_settings');

    if (isset($_POST['remove_access_token']) && $_POST['remove_access_token'] === '1') {
        delete_option('wgr_mp_access_token');
    } elseif (isset($_POST['wgr_mp_access_token'])) {
        $token = trim(sanitize_text_field(wp_unslash($_POST['wgr_mp_access_token'])));
        if ($token !== '') {
            if (get_option('wgr_mp_access_token', null) === null) {
                add_option('wgr_mp_access_token', $token, '', 'no');
            } else {
                update_option('wgr_mp_access_token', $token);
            }
        }
    }

    wp_safe_redirect(add_query_arg(
        'settings-updated',
        '1',
        admin_url('options-general.php?page=wedding-gifts-registry')
    ));
    exit;
});
