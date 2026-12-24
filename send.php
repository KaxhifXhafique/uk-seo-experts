<?php
// UK SEO Experts: enquiry form handler. The mailbox below must exist in Hostinger.
$to   = 'info@ukseoexperts.co.uk';
$from = 'info@ukseoexperts.co.uk';

function go($url) { header('Location: ' . $url, true, 303); exit; }
function clean($v, $max = 300) {
    $v = is_string($v) ? $v : '';
    return mb_substr(trim(preg_replace('/[\x00-\x1F\x7F]+/u', ' ', strip_tags($v)) ?? ''), 0, $max);
}

if ($_SERVER['REQUEST_METHOD'] !== 'POST') go('contact.html');
if (!empty($_POST['company_fax'])) go('thank-you.html');            // hidden field, only bots fill it in

$name  = clean($_POST['name'] ?? '', 80);
$raw   = $_POST['email'] ?? '';
$email = is_string($raw) ? filter_var(trim($raw), FILTER_VALIDATE_EMAIL) : false;
if ($name === '' || !$email) go('contact.html?error=missing');

$service = clean($_POST['service'] ?? '', 40) ?: 'Not chosen';
$message = is_string($_POST['message'] ?? '') ? mb_substr(trim(strip_tags($_POST['message'] ?? '')), 0, 3000) : '';

$lines = [
    'Name: ' . $name,
    'Email: ' . $email,
    'Phone: ' . (clean($_POST['phone'] ?? '', 30) ?: '-'),
    'Website: ' . (clean($_POST['site_url'] ?? '', 160) ?: '-'),
    'Needs help with: ' . $service,
    'Plan chosen: ' . (clean($_POST['plan'] ?? '', 60) ?: '-'),
    'Sent from page: ' . clean($_POST['page'] ?? '', 80),
];
foreach (['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'gclid'] as $k) {
    if (!empty($_POST[$k])) $lines[] = $k . ': ' . clean($_POST[$k]);
}
$lines[] = '';
$lines[] = $message !== '' ? $message : '(no message)';

$subject = '=?UTF-8?B?' . base64_encode('Audit request: ' . $service . ', ' . $name) . '?=';
$headers = "From: UK SEO Experts <$from>\r\nReply-To: $email\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8";

$sent = @mail($to, $subject, implode("\r\n", $lines), $headers);
go($sent ? 'thank-you.html' : 'contact.html?error=failed');
