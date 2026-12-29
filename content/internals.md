## History and Internals

### PHP Tools, FI, Construction Kit, and PHP/FI

PHP as it's known today is actually the successor to a product named PHP/FI. Created in 1994 by Rasmus Lerdorf, the very first incarnation of PHP was a simple set of Common Gateway Interface (CGI) binaries written in the C programming language. Originally used for tracking visits to his online resume, he named the suite of scripts "Personal Home Page Tools," more frequently referenced as "PHP Tools." Over time, more functionality was desired, and Rasmus rewrote PHP Tools, producing a much larger and richer implementation. This new model was capable of database interaction and more, providing a framework upon which users could develop simple dynamic web applications such as guestbooks. In June of 1995, Rasmus [» released](https://groups.google.com/group/comp.infosystems.www.authoring.cgi/msg/cc7d43454d64d133) the source code for PHP Tools to the public, which allowed developers to use it as they saw fit. This also permitted - and encouraged - users to provide fixes for bugs in the code, and to generally improve upon it.

In September of that year, Rasmus expanded upon PHP and - for a short time - actually dropped the PHP name. Now referring to the tools as FI (short for "Forms Interpreter"), the new implementation included some of the basic functionality of PHP as we know it today. It had Perl-like variables, automatic interpretation of form variables, and HTML embedded syntax. The syntax itself was similar to that of Perl, albeit much more limited, simple, and somewhat inconsistent. In fact, to embed the code into an HTML file, developers had to use HTML comments. Though this method was not entirely well-received, FI continued to enjoy growth and acceptance as a CGI tool --- but still not quite as a language. However, this began to change the following month; in October, 1995, Rasmus released a complete rewrite of the code. Bringing back the PHP name, it was now (briefly) named "Personal Home Page Construction Kit," and was the first release to boast what was, at the time, considered an advanced scripting interface. The language was deliberately designed to resemble C in structure, making it an easy adoption for developers familiar with C, Perl, and similar languages. Having been thus far limited to UNIX and POSIX-compliant systems, the potential for a Windows NT implementation was being explored.

The code got another complete makeover, and in April of 1996, combining the names of past releases, Rasmus introduced PHP/FI. This second-generation implementation began to truly evolve PHP from a suite of tools into a programming language in its own right. It included built-in support for DBM, mSQL, and Postgres95 databases, cookies, user-defined function support, and much more. That June, PHP/FI was given a version 2.0 status. An interesting fact about this, however, is that there was only one single full version of PHP 2.0. When it finally graduated from beta status in November, 1997, the underlying parsing engine was already being entirely rewritten.

### PHP 6

The plan for PHP 6 was to feature deep support for Unicode in the engine and language. This work was later abandoned, but other features that had been targeted for PHP 6 were instead incorporated into PHP 5.3 ([namespaces](https://www.php.net/manual/en/language.namespaces.php)) and PHP 5.4 ([trait](https://www.php.net/manual/en/language.oop5.traits.php), "short" array syntax).

### Collecting Cycles

Traditionally, reference counting memory mechanisms, such as that used previously by PHP, fail to address circular reference memory leaks; however, as of PHP 5.3.0, PHP implements the synchronous algorithm from the [» Concurrent Cycle Collection in Reference Counted Systems](https://pages.cs.wisc.edu/~cymen/misc/interests/Bacon01Concurrent.pdf) paper which addresses that issue.

### Introduction

This extension allows the loading of shared libraries (`.DLL` or `.so`), calling of C functions and accessing of C data structures in pure PHP, without having to have deep knowledge of the Zend extension API, and without having to learn a third “intermediate” language. The public API is implemented as a single class [FFI](https://www.php.net/manual/en/class.ffi.php) with several static methods (some of them may be called dynamically), and overloaded object methods, which perform the actual interaction with C data.

**Caution**

FFI is dangerous, since it allows to interface with the system on a very low level. The FFI extension should only be used by developers having a working knowledge of C and the used C APIs. To minimize the risk, the FFI API usage may be restricted with the [ffi.enable](https://www.php.net/manual/en/ffi.configuration.php#ini.ffi.enable) `php.ini` directive.

### Built-in web server

**Warning**

This web server is designed to aid application development. It may also be useful for testing purposes or for application demonstrations that are run in controlled environments. It is not intended to be a full-featured web server. It should not be used on a public network.

The CLI SAPI provides a built-in web server.

The web server runs only one single-threaded process, so PHP applications will stall if a request is blocked.

Source: PHP Manual, © the PHP Documentation Group, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Copied word for word from [php.net/manual/en/history.php.php#history.phpfi](https://www.php.net/manual/en/history.php.php#history.phpfi), [php.net/manual/en/history.php.php#history.php6](https://www.php.net/manual/en/history.php.php#history.php6), [php.net/manual/en/features.gc.collecting-cycles.php#features.gc.collecting-cycles](https://www.php.net/manual/en/features.gc.collecting-cycles.php#features.gc.collecting-cycles), [php.net/manual/en/book.ffi.php#intro.ffi](https://www.php.net/manual/en/book.ffi.php#intro.ffi), [php.net/manual/en/features.commandline.webserver.php#features.commandline.webserver](https://www.php.net/manual/en/features.commandline.webserver.php#features.commandline.webserver) on 2026-12-29.
