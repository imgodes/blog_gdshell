// Componentes disponíveis em todo arquivo .mdx, sem precisar de import.
import Card from './Card.astro';
import CardImage from './CardImage.astro';
import CardPart from './CardPart.astro';
import Column from './Column.astro';
import Columns from './Columns.astro';
import CpuCycle from './CpuCycle.astro';
import CpuFactorial from './CpuFactorial.astro';
import Figure from './Figure.astro';
import ImageOnClick from './ImageOnClick.astro';
import Step from './Step.astro';
import Stepper from './Stepper.astro';
import TabItem from './TabItem.astro';
import Tabs from './Tabs.astro';
import Timeline from './Timeline.astro';
import TimelineItem from './TimelineItem.astro';

export const components = {
  Card,
  CardHeader: CardPart,
  CardBody: CardPart,
  CardFooter: CardPart,
  CardImage,
  Column,
  Columns,
  CpuCycle,
  CpuFactorial,
  Figure,
  ImageOnClick,
  Step,
  Stepper,
  TabItem,
  Tabs,
  Timeline,
  TimelineItem,
};
