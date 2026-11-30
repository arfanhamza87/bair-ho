/**
 * Minimal Jest stand-in for react-native-reanimated.
 *
 * Reanimated 4.7's own Jest setup currently fails under jest-expo (its native
 * initializer calls an API the JS fallback doesn't implement). Our tests check
 * behaviour (navigation, state), not animation, so this mock maps Reanimated to
 * plain React Native components and static values. Add APIs here as the app
 * starts using them.
 */
const React = require('react');
const { ScrollView, View, Text, Image } = require('react-native');

function makeSharedValue(initial) {
  let current = initial;
  return {
    get: () => current,
    set: (next) => {
      current = typeof next === 'function' ? next(current) : next;
    },
    get value() {
      return current;
    },
    set value(next) {
      current = next;
    },
  };
}

function interpolate(value, input, output) {
  // Linear interpolation with clamping, good enough for tests.
  if (value <= input[0]) return output[0];
  for (let i = 1; i < input.length; i += 1) {
    if (value <= input[i]) {
      const t = (value - input[i - 1]) / (input[i] - input[i - 1]);
      return output[i - 1] + t * (output[i] - output[i - 1]);
    }
  }
  return output[output.length - 1];
}

const passthroughAnimation = (toValue) => toValue;
const easing = () => (t) => t;
const Easing = {
  linear: (t) => t,
  quad: (t) => t,
  cubic: (t) => t,
  in: easing,
  out: easing,
  inOut: easing,
  back: easing,
};

const Animated = {
  View,
  ScrollView,
  Text,
  Image,
  createAnimatedComponent: (Component) => Component,
};

module.exports = {
  __esModule: true,
  default: Animated,
  ...Animated,
  Easing,
  useSharedValue: (initial) => React.useState(() => makeSharedValue(initial))[0],
  useAnimatedStyle: () => ({}),
  useAnimatedRef: () => React.useRef(null),
  useAnimatedScrollHandler: () => undefined,
  useReducedMotion: () => false,
  interpolate,
  interpolateColor: (_value, _input, output) => output[0],
  withTiming: passthroughAnimation,
  withDelay: (_delay, animation) => animation,
  withRepeat: (animation) => animation,
  cancelAnimation: () => undefined,
};
