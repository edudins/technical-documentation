## What is PHP?

PHP (recursive acronym for *PHP: Hypertext Preprocessor*) is a widely-used open source general-purpose scripting language that is especially suited for web development and can be embedded into HTML.

Nice, but what does that mean? An example:

**Example #1 An introductory example**

```php
<!DOCTYPE html>
<html>
    <head>
        <title>Example</title>
    </head>
    <body>

        <?php
            echo "Hi, I'm a PHP script!";
        ?>

    </body>
</html>
```

Instead of lots of commands to output HTML (as seen in C or Perl), PHP pages contain HTML with embedded code that does something (in this case, output Hi, I'm a PHP script!). The PHP code is enclosed in special [start and end processing instructions `<?php` and `?>`](https://www.php.net/manual/en/language.basic-syntax.phpmode.php) that allow jumping in and out of PHP mode.

What distinguishes PHP from something like client-side JavaScript is that the code is executed on the server, generating HTML which is then sent to the client. The client would receive the results of running that script, but would not know what the underlying code was. A web server can even be configured to process all HTML files with PHP, and then there's no way that users can tell that PHP is being used.

The best part about using PHP is that it is extremely simple for a newcomer, but offers many advanced features for a professional programmer. Don't be afraid to read the long list of PHP's features. With PHP, almost anyone can get up and running and be writing simple scripts in no time at all.

Although PHP's development is focused on server-side scripting, much more can be done with it. Read on, and see more in the [What can PHP do?](https://www.php.net/manual/en/introduction.php#intro-whatcando) section, or go right to the [introductory tutorial](https://www.php.net/manual/en/tutorial.php) to jump straight to learning about web programming.

Source: PHP Manual, © the PHP Documentation Group, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Copied word for word from [php.net/manual/en/introduction.php#intro-whatis](https://www.php.net/manual/en/introduction.php#intro-whatis) on 2026-12-29.
