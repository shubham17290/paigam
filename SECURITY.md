# Security Policy

## Supported Versions

| Version | Supported          |
| ------- | ------------------ |
| 1.0.x   | :white_check_mark: |

## Reporting a Vulnerability

If you discover a security vulnerability in Paigam, please report it
responsibly:

1. Open a private [GitHub Security Advisory](https://github.com/shubham17290/paigam/security/advisories/new), **or**
2. Open an issue labeled `security` if a private channel isn't available.

Please do **not** disclose the vulnerability publicly until a fix has been
released.

## Notes

Paigam is a learning/demo project. A few known, intentional limitations:

- There is **no authentication** — anyone who can reach the app can create,
  edit, like, and delete chats.
- Likes are not tied to users; the counter only increments.
- There is **no input sanitization beyond schema validation and a 1000-character
  limit**, and **no rate limiting**.

Do not deploy Paigam with real or sensitive data without adding authentication,
authorization, and rate limiting first.
