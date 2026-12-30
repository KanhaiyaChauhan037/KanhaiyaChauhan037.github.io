import { Box } from "@chakra-ui/react";
import React from "react";

function SectionBackground() {
  return (
    <Box
      aria-hidden="true"
      position="absolute"
      inset="0"
      zIndex="0"
      pointerEvents="none"
      opacity=".3"
      bgImage="url(https://d1edzrgaei4psf.cloudfront.net/newHome/12.svg)"
      bgSize="100% auto"
      bgRepeat="repeat-y"
      bgPosition="top center"
    />
  );
}

export default SectionBackground;
