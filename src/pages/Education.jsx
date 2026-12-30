import { CalendarIcon, StarIcon } from "@chakra-ui/icons";
import { Box, Flex, Heading, Image, Spacer, Text } from "@chakra-ui/react";
import React from "react";
import { motion } from "framer-motion";
function Education() {
  return (
    <Flex flexDirection={"column"} gap="3" lineHeight={"2"}>
      <Heading letterSpacing={"1px"} size="sm">
        FULL STACK WEB DEVELOPMENT (Full Time)
      </Heading>
      <motion.div
        initial={{
          x: 80,
          opacity: 0,
        }}
        transition={{
          duration: 0.8,
        }}
        whileInView={{
          opacity: 1,
          x: 0,
        }}
      >
        <Text letterSpacing={"1px"} as="i" fontWeight={"400"}>
          @ Masai School, Bangalore <br />
          <CalendarIcon /> 04/22 to present | Remote
        </Text>
      </motion.div>
      <Heading letterSpacing={"1px"} size="sm">
        BACHELOR OF ARTS (B.A.) , Honours
      </Heading>
      <motion.div
        initial={{
          x: 80,
          opacity: 0,
        }}
        transition={{
          duration: 0.8,
        }}
        whileInView={{
          opacity: 1,
          x: 0,
        }}
      >
        <Text letterSpacing={"1px"} as="i" fontWeight={"400"}>
          @ SUKSN , Siddharthnagar , Uttar Pradesh <br />
          <CalendarIcon /> AUG 2019 - APRIL 2022 <br />
          <StarIcon color="orange.500" /> Grade 57%
        </Text>
      </motion.div>
      <Heading letterSpacing={"1px"} size="sm">
        DIPLOMA IN COMPUTER APPLICATION (DCA)
      </Heading>
      <motion.div
        initial={{
          x: 80,
          opacity: 0,
        }}
        transition={{
          duration: 0.8,
        }}
        whileInView={{
          opacity: 1,
          x: 0,
        }}
      >
        <Text letterSpacing={"1px"} as="i" fontWeight={"400"}>
          @ Rama Electronic Institute, Mau,Uttar Pradesh
          <br />
          <CalendarIcon /> JUL 2017 - JUL 2018
          <br />
          <StarIcon color="orange.500" /> Grade 80%
        </Text>
      </motion.div>
    </Flex>
  );
}

export default Education;
