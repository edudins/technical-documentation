## What can PHP do?

Anything. PHP is mainly focused on server-side scripting, so it can do anything any other CGI program can do, such as collect form data, generate dynamic page content, or send and receive cookies. But PHP can do much more.

There are two main areas where PHP scripts are used.

- Server-side scripting. This is the most widely used and main target field for PHP. Three things are needed to make this work: the PHP parser (CGI or server module), a web server, and a web browser. All these can run on a local machine in order to just experiment with PHP programming. See the [installation instructions](https://www.php.net/manual/en/install.php) section for more information.
- Command line scripting. A PHP script can be run without any server or browser; only the PHP parser is needed to use it this way. This type of usage is ideal for scripts regularly executed using **cron** (on Unix or macOS) or Task Scheduler (on Windows). These scripts can also be used for simple text processing tasks. See the section about [Command line usage of PHP](https://www.php.net/manual/en/features.commandline.php) for more information.

PHP can be [used](https://www.php.net/manual/en/install.php) on all major operating systems, including Linux, many Unix variants (including HP-UX, Solaris and OpenBSD), Microsoft Windows, macOS, RISC OS, and probably others. PHP also has support for most of the web servers today. This includes Apache, IIS, and many others. And this includes any web server that can utilize the FastCGI PHP binary, like lighttpd and nginx. PHP works as either a module, or as a CGI processor.

So with PHP, developers have the freedom of choosing an operating system and a web server. Furthermore, they also have the choice of using procedural programming or object-oriented programming (OOP), or a mixture of them both.

PHP is not limited to outputting HTML. PHP's abilities include outputting rich file types, such as images or PDF files, encrypting data, and sending emails. It can also easily output any text, such as JSON or XML. PHP can autogenerate these files, and save them in the filesystem, instead of printing them out, forming a server-side cache for dynamic content.

One of the strongest and most significant features in PHP is its support for a [wide range of databases](https://www.php.net/manual/en/refs.database.php). Writing a database-enabled web page is incredibly simple using one of the database specific extensions (e.g., for [MySQL](https://www.php.net/manual/en/book.mysqli.php)), or using an abstraction layer like [PDO](https://www.php.net/manual/en/book.pdo.php), or connect to any database supporting the Open Database Connection standard via the [ODBC](https://www.php.net/manual/en/book.uodbc.php) extension. Other databases may utilize [cURL](https://www.php.net/manual/en/book.curl.php) or [sockets](https://www.php.net/manual/en/book.sockets.php), like CouchDB.

PHP also has support for talking to other services using protocols such as LDAP, IMAP, SNMP, NNTP, POP3, HTTP, COM (on Windows) and countless others. It can also open raw network sockets and interact using any other protocol.

PHP has useful [text processing](https://www.php.net/manual/en/refs.basic.text.php) features, which include the Perl compatible regular expressions ([PCRE](https://www.php.net/manual/en/book.pcre.php)), and many extensions and tools to [parse and access XML documents](https://www.php.net/manual/en/refs.xml.php). PHP standardizes all of the XML extensions on the solid base of [libxml2](https://www.php.net/manual/en/book.libxml.php), and extends the feature set by adding [SimpleXML](https://www.php.net/manual/en/book.simplexml.php), [XMLReader](https://www.php.net/manual/en/book.xmlreader.php) and [XMLWriter](https://www.php.net/manual/en/book.xmlwriter.php) support.

And many other interesting extensions exist, which are categorized both [alphabetically](https://www.php.net/manual/en/extensions.php) and by [category](https://www.php.net/manual/en/funcref.php). And there are additional [PECL extensions](https://www.php.net/manual/en/install.pecl.intro.php) that may or may not be documented within the PHP manual itself, like [» XDebug](https://xdebug.org/).

This page is not enough to list all the features and benefits PHP can offer. Read on in the sections about [installing PHP](https://www.php.net/manual/en/install.php), and see the [function reference](https://www.php.net/manual/en/funcref.php) part for explanation of the extensions mentioned here.

Source: PHP Manual, © the PHP Documentation Group, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Copied word for word from [php.net/manual/en/introduction.php#intro-whatcando](https://www.php.net/manual/en/introduction.php#intro-whatcando) on 2026-12-29.
