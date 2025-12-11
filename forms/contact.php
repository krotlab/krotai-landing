<?php
/**
 * KROT AI Contact Form Handler
 *
 * IMPORTANT: This form is currently DISABLED for security reasons.
 * The original implementation had critical security vulnerabilities:
 * - No input sanitization (XSS risk)
 * - No email validation (Header Injection risk)
 * - No CSRF protection
 * - No rate limiting
 *
 * Before enabling, implement proper security measures.
 * See: audit/04-SECURITY-AUDIT.md for details.
 */

// Form is disabled
http_response_code(503);
header('Content-Type: application/json');
echo json_encode([
    'error' => true,
    'message' => 'Форма временно недоступна. Пожалуйста, свяжитесь с нами по email: info@1safety.ru'
]);
exit;

// ============================================================================
// ORIGINAL CODE (DISABLED - DO NOT USE WITHOUT SECURITY FIXES)
// ============================================================================
/*
$receiving_email_address = 'contact@example.com';

if( file_exists($php_email_form = '../assets/vendor/php-email-form/php-email-form.php' )) {
    include( $php_email_form );
} else {
    die( 'Unable to load the "PHP Email Form" Library!');
}

$contact = new PHP_Email_Form;
$contact->ajax = true;

$contact->to = $receiving_email_address;
$contact->from_name = $_POST['name'];
$contact->from_email = $_POST['email'];
$contact->subject = $_POST['subject'];

$contact->add_message( $_POST['name'], 'From');
$contact->add_message( $_POST['email'], 'Email');
$contact->add_message( $_POST['message'], 'Message', 10);

echo $contact->send();
*/
