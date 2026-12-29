## New Features in PHP 8.6

### Default values for readonly properties

[Readonly properties](https://www.php.net/manual/en/language.oop5.properties.php#language.oop5.properties.readonly-properties), including those of [readonly classes](https://www.php.net/manual/en/language.oop5.basic.php#language.oop5.basic.class.readonly), may now declare default values. The default value counts as the initialization of the property, so the property cannot be assigned again, not even from the constructor.

```php
<?php
class Config
{
    public readonly int $timeout = 30;
}

$config = new Config();
var_dump($config->timeout); // int(30)
```

### Reference assignment on WeakMap

It is now possible to use reference assignment on a [WeakMap](https://www.php.net/manual/en/class.weakmap.php) without the key needing to be present beforehand.

```php
<?php
$obj = new stdClass();
$map = new WeakMap();
$count = 0;

// Previously: Error: "Object stdClass#1 not contained in WeakMap"
$map[$obj] = &$count;
$count++;

var_dump($map[$obj]); // int(1)
```

### __debugInfo() on enums

It is now possible to define the [__debugInfo()](https://www.php.net/manual/en/language.oop5.magic.php#language.oop5.magic.debuginfo) magic method on [enums](https://www.php.net/manual/en/language.enumerations.php). Previously, this resulted in a fatal error.

```php
<?php
enum Suit: string
{
    case Hearts = 'H';
    case Spades = 'S';

    public function __debugInfo(): array
    {
        return ['suit' => $this->name, 'symbol' => $this->value];
    }
}

var_dump(Suit::Hearts);
```

The above example will output:

```text
enum(Suit::Hearts) (2) {
  ["suit"]=>
  string(6) "Hearts"
  ["symbol"]=>
  string(1) "H"
}
```

### #[\Override] for class constants

The [Override](https://www.php.net/manual/en/class.override.php) attribute can now be applied to class constants, including enum cases. As with methods and properties, a compile-time error is raised if no matching constant exists in a parent class or implemented interface.

```php
<?php
interface HasVersion
{
    const VERSION = '1.0';
}

class Package implements HasVersion
{
    #[\Override]
    const VERSION = '2.0';

    // Fatal error: Package::NAME has #[\Override] attribute,
    // but no matching parent constant exists
    // #[\Override]
    // const NAME = 'package';
}
```

### Partial function application

Added support for [partial function application](https://www.php.net/manual/en/functions.partial-application.php). A call in which one or more arguments are replaced by the `?` placeholder, or the remaining arguments by the `...` placeholder, creates a [Closure](https://www.php.net/manual/en/class.closure.php) that accepts the missing arguments.

```php
<?php
function add(int $a, int $b, int $c = 0): int
{
    return $a + $b + $c;
}

// "?" replaces exactly one argument
$addOne = add(1, ?);
var_dump($addOne(5)); // int(6)

// "..." replaces all remaining arguments
$addToOne = add(1, ...);
var_dump($addToOne(2, 3)); // int(6)

// Works with any callable, including internal functions
$stripSpaces = str_replace(' ', '', ?);
var_dump($stripSpaces('a b c')); // string(3) "abc"
```

### Mutating objects stored in constants

Objects stored in constants or class constants can now be mutated directly via `OBJ->prop = $val`.

```php
<?php
const CONFIG = new stdClass();

// Previously: "Fatal error: Cannot use temporary expression in write context"
CONFIG->debug = true;

var_dump(CONFIG->debug); // bool(true)
```

### Endianness modifiers for pack() and unpack()

[pack()](https://www.php.net/manual/en/function.pack.php) and [unpack()](https://www.php.net/manual/en/function.unpack.php) now accept the `<` (little-endian) and `>` (big-endian) modifiers after the `s`, `S`, `l`, `L`, `q` and `Q` integer format codes, and after the `f` and `d` float and double format codes.

```php
<?php
echo bin2hex(pack('l>', 1)), PHP_EOL;   // Prints "00000001"
echo bin2hex(pack('l<', 1)), PHP_EOL;   // Prints "01000000"
echo bin2hex(pack('f>', 1.5)), PHP_EOL; // Prints "3fc00000"

var_dump(unpack('s>value', "\xff\xfe")); // ["value" => int(-2)]
```

Source: PHP Manual, © the PHP Documentation Group, [CC BY 3.0](https://creativecommons.org/licenses/by/3.0/). Copied word for word from [php.net/manual/en/migration86.new-features.php#migration86.new-features.core](https://www.php.net/manual/en/migration86.new-features.php#migration86.new-features.core) on 2026-12-29.
