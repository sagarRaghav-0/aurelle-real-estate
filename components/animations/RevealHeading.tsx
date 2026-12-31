type Props = {
  id: string;
  className: string;
  title: string;
  emphasis: string;
};

// The surrounding section controls the reveal so it reverses with the other copy.
export default function RevealHeading({ id, className, title, emphasis }: Props) {
  return (
    <h2 id={id} className={className} data-reveal="group">
      <span className="block">{title}</span>{" "}
      <em className="block">{emphasis}</em>
    </h2>
  );
}
