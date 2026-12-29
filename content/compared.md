## PHP and Other Languages

### String to Number Comparison

Non-strict comparisons between numbers and non-numeric strings now work by casting the number to string and comparing the strings. Comparisons between numbers and numeric strings continue to work as before. Notably, this means that `0 == "not-a-number"` is considered false now.

| Comparison | Before | After |
|---|---|---|
| `0 == "0"` | **`true`** | **`true`** |
| `0 == "0.0"` | **`true`** | **`true`** |
| `0 == "foo"` | **`true`** | **`false`** |
| `0 == ""` | **`true`** | **`false`** |
| `42 == " 42"` | **`true`** | **`true`** |
| `42 == "42foo"` | **`true`** | **`false`** |

Compare: [ECMAScript: IsLooselyEqual](https://tc39.es/ecma262/multipage/abstract-operations.html#sec-islooselyequal), [Python: Comparisons](https://docs.python.org/3/library/stdtypes.html#comparisons)

### Variable scope

The scope of a variable is the context within which it is defined. PHP has a function scope and a global scope. Any variable defined outside a function is limited to the global scope. When a file is included, the code it contains inherits the variable scope of the line on which the include occurs.

Any variable created inside a named function or an [anonymous](https://www.php.net/manual/en/functions.anonymous.php) function is limited to the scope of the function body. However, [arrow functions](https://www.php.net/manual/en/functions.arrow.php) bind variables from the parent scope to make them available inside the body. If a file include occurs inside a function within the calling file, the variables contained in the called file will be available as if they had been defined inside the calling function.

**Example #2 Example of local variable scope**

```php
<?php
$a = 1; // global scope

function test()
{ 
    var_dump($a); // Variable $a is undefined as it refers to a local version of $a
}

test();
```

Compare: [Python: Resolution of names](https://docs.python.org/3/reference/executionmodel.html#resolution-of-names)

### Arrays

An [array](https://www.php.net/manual/en/language.types.array.php) in PHP is actually an ordered map. A map is a type that associates *values* to *keys*. This type is optimized for several different uses; it can be treated as an array, list (vector), hash table (an implementation of a map), dictionary, collection, stack, queue, and probably more. As [array](https://www.php.net/manual/en/language.types.array.php) values can be other [array](https://www.php.net/manual/en/language.types.array.php)s, trees and multidimensional [array](https://www.php.net/manual/en/language.types.array.php)s are also possible.

Compare: [Python: Mapping types](https://docs.python.org/3/library/stdtypes.html#typesmapping)

### Overloading

Overloading in PHP provides means to dynamically create properties and methods. These dynamic entities are processed via magic methods one can establish in a class for various action types.

> **Note**:
> 
> PHP's interpretation of overloading is different than most object-oriented languages. Overloading traditionally provides the ability to have multiple methods with the same name but different quantities and types of arguments.

Compare: [Java: Defining methods](https://docs.oracle.com/javase/tutorial/java/javaOO/methods.html)

### What References Are

References in PHP are a means to access the same variable content by different names. They are not like C pointers; for instance, you cannot perform pointer arithmetic using them, they are not actual memory addresses, and so on. See [What References Are Not](https://www.php.net/manual/en/language.references.arent.php) for more information. Instead, they are [symbol table](https://www.php.net/manual/en/features.gc.refcounting-basics.php) aliases. Note that in PHP, variable name and variable content are different, so the same content can have different names. The closest analogy is with Unix filenames and files - variable names are directory entries, while variable content is the file itself. References can be likened to hardlinking in Unix filesystem.

Source: PHP Manual, © the PHP Documentation Group, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Copied word for word from [php.net/manual/en/migration80.incompatible.php#migration80.incompatible.core.string-number-comparision](https://www.php.net/manual/en/migration80.incompatible.php#migration80.incompatible.core.string-number-comparision), [php.net/manual/en/language.variables.scope.php#language.variables.scope](https://www.php.net/manual/en/language.variables.scope.php#language.variables.scope), [php.net/manual/en/language.types.array.php#language.types.array](https://www.php.net/manual/en/language.types.array.php#language.types.array), [php.net/manual/en/language.oop5.overloading.php#language.oop5.overloading](https://www.php.net/manual/en/language.oop5.overloading.php#language.oop5.overloading), [php.net/manual/en/language.references.whatare.php#language.references.whatare](https://www.php.net/manual/en/language.references.whatare.php#language.references.whatare) on 2026-12-29.
