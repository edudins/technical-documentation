## Language Features

### Functional Operators

**Example #2 Chaining |> calls**

```php
<?php
$result = "PHP Rocks"
    |> htmlentities(...)
    |> str_split(...)
    |> (fn($x) => array_map(strtoupper(...), $x))
    |> (fn($x) => array_filter($x, fn($v) => $v != 'O'))
;
print_r($result);

$temp = "PHP Rocks";
$temp = htmlentities($temp);
$temp = str_split($temp);
$temp = array_map(strtoupper(...), $temp);
$temp = array_filter($temp, fn($v) => $v != 'O');
$result = $temp;
print_r($result);
?>
```

The above example will output:

```text
Array
(
    [0] => P
    [1] => H
    [2] => P
    [3] =>
    [4] => R
    [6] => C
    [7] => K
    [8] => S
)
Array
(
    [0] => P
    [1] => H
    [2] => P
    [3] =>
    [4] => R
    [6] => C
    [7] => K
    [8] => S
)
```

### Virtual properties

Virtual properties are properties that have no backing value. A property is virtual if neither its `get` nor `set` hook references the property itself using exact syntax. That is, a property named `$foo` whose hook contains `$this->foo` will be backed. But the following is not a backed property, and will error:

**Example #6 Virtual property**

```php
<?php
class Rectangle
{
    // A virtual property.
    public int $area {
        get => $this->h * $this->w;
    }

    public function __construct(public int $h, public int $w) {}
}

$s = new Rectangle(4, 5);
print $s->area; // prints 20
$s->area = 30; // Error, as there is no set operation defined.
?>
```

### Fibers overview

Fibers represent full-stack, interruptible functions. Fibers may be suspended from anywhere in the call-stack, pausing execution within the fiber until the fiber is resumed at a later time.

Fibers pause the entire execution stack, so the direct caller of the function does not need to change how it invokes the function.

Execution may be interrupted anywhere in the call stack using [Fiber::suspend()](https://www.php.net/manual/en/fiber.suspend.php) (that is, the call to [Fiber::suspend()](https://www.php.net/manual/en/fiber.suspend.php) may be in a deeply nested function or not even exist at all).

Unlike stack-less [Generator](https://www.php.net/manual/en/class.generator.php)s, each [Fiber](https://www.php.net/manual/en/class.fiber.php) has its own call stack, allowing them to be paused within deeply nested function calls. A function declaring an interruption point (that is, calling [Fiber::suspend()](https://www.php.net/manual/en/fiber.suspend.php)) need not change its return type, unlike a function using [`yield`](https://www.php.net/manual/en/language.generators.syntax.php#control-structures.yield) which must return a [Generator](https://www.php.net/manual/en/class.generator.php) instance.

### Yielding values with keys

PHP also supports associative arrays, and generators are no different. In addition to yielding simple values, as shown above, you can also yield a key at the same time.

The syntax for yielding a key/value pair is very similar to that used to define an associative array, as shown below.

**Example #2 Yielding a key/value pair**

```php
<?php
/*
 * The input is semi-colon separated fields, with the first
 * field being an ID to use as a key.
 */

$input = <<<'EOF'
1;PHP;Likes dollar signs
2;Python;Likes whitespace
3;Ruby;Likes blocks
EOF;

function input_parser($input) {
    foreach (explode("\n", $input) as $line) {
        $fields = explode(';', $line);
        $id = array_shift($fields);

        yield $id => $fields;
    }
}

foreach (input_parser($input) as $id => $fields) {
    echo "$id:\n";
    echo "    $fields[0]\n";
    echo "    $fields[1]\n";
}
```

The above example will output:

```text
1:
    PHP
    Likes dollar signs
2:
    Python
    Likes whitespace
3:
    Ruby
    Likes blocks
```

### First class callable syntax

**Example #1 Simple first class callable syntax**

```php
<?php
class Foo {
   public function method() {}
   public static function staticmethod() {}
   public function __invoke() {}
}

$obj = new Foo();
$classStr = 'Foo';
$methodStr = 'method';
$staticmethodStr = 'staticmethod';


$f1 = strlen(...);
$f2 = $obj(...);  // invokable object
$f3 = $obj->method(...);
$f4 = $obj->$methodStr(...);
$f5 = Foo::staticmethod(...);
$f6 = $classStr::$staticmethodStr(...);

// traditional callable using string, array
$f7 = 'strlen'(...);
$f8 = [$obj, 'method'](...);
$f9 = [Foo::class, 'staticmethod'](...);
```

Source: PHP Manual, © the PHP Documentation Group, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Copied word for word from [php.net/manual/en/language.operators.functional.php#example-2](https://www.php.net/manual/en/language.operators.functional.php#example-2), [php.net/manual/en/language.oop5.property-hooks.php#language.oop5.property-hooks.virtual](https://www.php.net/manual/en/language.oop5.property-hooks.php#language.oop5.property-hooks.virtual), [php.net/manual/en/language.fibers.php#language.fibers.overview](https://www.php.net/manual/en/language.fibers.php#language.fibers.overview), [php.net/manual/en/language.generators.syntax.php#control-structures.yield.associative](https://www.php.net/manual/en/language.generators.syntax.php#control-structures.yield.associative), [php.net/manual/en/functions.first_class_callable_syntax.php#example-1](https://www.php.net/manual/en/functions.first_class_callable_syntax.php#example-1) on 2026-12-29.
