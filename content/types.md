## Types

Every single expression in PHP has one of the following built-in types depending on its value:

- [null](https://www.php.net/manual/en/language.types.null.php)
- [bool](https://www.php.net/manual/en/language.types.boolean.php)
- [int](https://www.php.net/manual/en/language.types.integer.php)
- [float](https://www.php.net/manual/en/language.types.float.php) (floating-point number)
- [string](https://www.php.net/manual/en/language.types.string.php)
- [array](https://www.php.net/manual/en/language.types.array.php)
- [object](https://www.php.net/manual/en/language.types.object.php)
- [callable](https://www.php.net/manual/en/language.types.callable.php)
- [resource](https://www.php.net/manual/en/language.types.resource.php)

PHP is a dynamically typed language, which means that by default there is no need to specify the type of a variable, as this will be determined at runtime. However, it is possible to statically type some aspect of the language via the use of [type declarations](https://www.php.net/manual/en/language.types.declarations.php). Different types that are supported by PHP's type system can be found at the [type system](https://www.php.net/manual/en/language.types.type-system.php) page.

Types restrict the kind of operations that can be performed on them. However, if an expression/variable is used in an operation which its type does not support, PHP will attempt to [type juggle](https://www.php.net/manual/en/language.types.type-juggling.php) the value into a type that supports the operation. This process depends on the context in which the value is used. For more information, see the section on [Type Juggling](https://www.php.net/manual/en/language.types.type-juggling.php).

**Tip**

[The type comparison tables](https://www.php.net/manual/en/types.comparisons.php) may also be useful, as various examples of comparison between values of different types are present.

> **Note**:
> 
> It is possible to force an expression to be evaluated to a certain type by using a [type cast](https://www.php.net/manual/en/language.types.type-juggling.php#language.types.typecasting). A variable can also be type cast in-place by using the [settype()](https://www.php.net/manual/en/function.settype.php) function on it.

To check the value and type of an [expression](https://www.php.net/manual/en/language.expressions.php), use the [var_dump()](https://www.php.net/manual/en/function.var-dump.php) function. To retrieve the type of an [expression](https://www.php.net/manual/en/language.expressions.php), use the [get_debug_type()](https://www.php.net/manual/en/function.get-debug-type.php) function. However, to check if an expression is of a certain type use the `is_type` functions instead.

**Example #1 Different Types**

```php
<?php
$a_bool = true;   // a bool
$a_str  = "foo";  // a string
$a_str2 = 'foo';  // a string
$an_int = 12;     // an int

echo get_debug_type($a_bool), "\n";
echo get_debug_type($a_str), "\n";

// If this is an integer, increment it by four
if (is_int($an_int)) {
    $an_int += 4;
}
var_dump($an_int);

// If $a_bool is a string, print it out
if (is_string($a_bool)) {
    echo "String: $a_bool";
}
?>
```

Output of the above example in PHP 8:

```text
bool
string
int(16)
```

> **Note**:
> 
> Prior to PHP 8.0.0, where the [get_debug_type()](https://www.php.net/manual/en/function.get-debug-type.php) is not available, the [gettype()](https://www.php.net/manual/en/function.gettype.php) function can be used instead. However, it doesn't use the canonical type names.

Source: PHP Manual, © the PHP Documentation Group, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Copied word for word from [php.net/manual/en/language.types.intro.php](https://www.php.net/manual/en/language.types.intro.php) on 2026-12-29.
