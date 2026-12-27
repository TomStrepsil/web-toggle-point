import { forwardRef, memo } from "react";
import type { ComponentProps, ComponentType, ForwardedRef } from "react";
import { describe, expectTypeOf, it } from "vitest";
import withJsonIsomorphism from ".";

interface TestProps {
  serialized: string;
  other: number;
}

type ExpectedComponent = ComponentType<{ serialized?: string; other: number }>;

const Component = ({ serialized, other }: TestProps) => (
  <i>
    {serialized}
    {other}
  </i>
);

const ComponentWithRef = (
  { serialized }: TestProps,
  ref: ForwardedRef<HTMLElement>
) => <i ref={ref}>{serialized}</i>;

const options = { scriptId: "test-script-id", propName: "serialized" } as const;

describe("withJsonIsomorphism", () => {
  it("should only make the serialized prop optional, for a function component", () => {
    const Wrapped = withJsonIsomorphism(Component, console.warn, options);

    expectTypeOf(Wrapped).branded.toEqualTypeOf<ExpectedComponent>();
  });

  it("should only make the serialized prop optional, for a memo component", () => {
    const Wrapped = withJsonIsomorphism(memo(Component), console.warn, options);

    expectTypeOf(Wrapped).branded.toEqualTypeOf<ExpectedComponent>();
  });

  it("should only make the serialized prop optional, and not accept a ref, for a component that forwards a ref", () => {
    const Wrapped = withJsonIsomorphism(
      forwardRef(ComponentWithRef),
      console.warn,
      options
    );

    expectTypeOf(Wrapped).toExtend<ComponentType<{ other: number }>>();
    expectTypeOf(Wrapped).not.toExtend<ComponentType<{ serialized: string }>>();
    expectTypeOf<ComponentProps<typeof Wrapped>>().not.toHaveProperty("ref");
  });

  it("should only accept the name of a prop that the component has", () => {
    withJsonIsomorphism(memo(Component), console.warn, {
      scriptId: "test-script-id",
      // @ts-expect-error -- not a prop of the component
      propName: "missing"
    });
  });
});
