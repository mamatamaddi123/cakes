import React, { useState, useEffect } from 'react';

import AboutComponent from "../../Components/About"

const AboutUs = () => {

  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

 

 



  return (
    <div  >

      <AboutComponent />

  

    </div>
  );
};

export default AboutUs;
