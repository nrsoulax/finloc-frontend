import SvgIcon from '@mui/material/SvgIcon';


const svgHelper = () => {
  const CustomIcon = (props) => {
    return (
      <SvgIcon {...props}>
        <path d={props.path} />
        {props.path2 && (<path d={props.path2} />)}
      </SvgIcon>
    );
  }

  return {
    CustomIcon
  }
}

export default svgHelper;